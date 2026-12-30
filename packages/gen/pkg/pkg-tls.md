---
title: tls
description: TLS 1.3 and certificate checks; only `tls.io` uses sockets (unaudited; not for production). 364 public items.
---

```sh
blood pkg add tls
```

This page has the README from [pkg/tls](https://github.com/anomalyco/blood/tree/v0.0.28/pkg/tls) at v0.0.28, then [every public item](#api). The README's code samples are upstream's and weren't compiled for this site.

| Package | What it does |
|---|---|
| `tls` | TLS 1.3 and certificate checks; only `tls.io` uses sockets (unaudited; not for production). |
| `tls.awslc` | Early. AWS-LC `tls.Tls`. |
| `tls.io` | TLS 1.3 and certificate checks; only `tls.io` uses sockets (unaudited; not for production). |

> [!WARNING]
> **Blood TLS is early pre-alpha and unaudited. Do not use it in production.** APIs will change.
> See [audit onboarding](https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/tls-audit-onboarding.md).

Sans-I/O TLS 1.3 and X.509 path validation in Blood.

Caller supplies incoming bytes, verification time and 32 fresh random bytes per handshake.
`step` consumes complete records from `rx` and appends outgoing records to `tx`. Pure Blood over
`std`, with no foreign symbols or package C sources. `pkg/tls/package.blood` currently declares
`caps: [.Fs]` solely because `TrustStore.system()` requests `std.sys.TlsRoots` (which currently
widens from `.Fs` because manifests have no dedicated `.TlsRoots` word; the manifest therefore
permits `.Fs`, though no non-test function in `pkg/tls` requests `std.sys.Fs` or any other host
service).

Both roles support all three RFC 8446 §B.4 suites, X25519/P-256/P-384, at most one HelloRetryRequest and
ALPN. The server selects an SNI identity with optional fallback and signs CertificateVerify with
Ed25519, ECDSA P-256/P-384 (RFC 6979), or RSA-PSS (`rsa_pss_rsae_sha256/384/512`) for
2048–4096-bit two-prime keys. RSA-PSS signing is blinded and post-checked (a failed post-check wipes the candidate signature before returning `BadSignature`); signing failures (blinding
exhaustion, failed `r * r^-1 == 1 mod n`, malformed packed RSA keys, mismatched key/scheme pairs)
fail `BadSignature` rather than trapping, and in a server handshake fail `Rule.InternalError`
(`internal_error`) before `ServerHello`. Client verifies Ed25519, ECDSA P-256/P-384, RSA-PSS
(`rsa_pss_rsae_*`, `rsa_pss_pss_*`); PKCS#1 v1.5 is certificate-only.

`ServerIdentity.from_pem` loads a leaf-first chain (up to 8 certificates) and an unencrypted
key: PKCS#8 (Ed25519, P-256/P-384, two-prime RSA), SEC1 (P-256/P-384), or PKCS#1 (two-prime RSA); encrypted keys are rejected. It
checks links, CA/usage constraints, RSA CRT relations and key correspondence. `ServerKey` is a public type with private fields wrapped behind linear `WipeGuard` (cleared via `wipe`); RSA needs an `rsaEncryption` leaf key.
The client checks chain, trust store, time and SAN DNS/IP; common names never establish identity.

`Cert.sans(der)` returns supported names in certificate order as `Cert.San` values: `Dns(str)`,
`Uri(str)`, `Ip(std.sys.IpAddr)` or `Email(str)`. It skips other valid name forms and returns an
empty vector when the SAN extension is absent. Extraction does not verify identity.

`cert_client_leaf_p256` issues a clientAuth leaf with one critical URI SAN. The writer preserves
the exact ASCII bytes of an absolute URI with a nonempty scheme-specific part. Invalid URIs and
URIs longer than 65536 bytes fail with `CertWriteError.BadUri`. An issuer with extended key usage
must permit clientAuth for this leaf or serverAuth for `cert_leaf_p256`.

TLS 1.3 only; NewSessionTicket is parsed and discarded. No resumption, 0-RTT, client certificate
authentication, `rsa_pss_pss_*` leaf signing or OCSP/CRL checking.

## Using it

`Net` is the transport: `read` appends arrived bytes and returns how many (0 at EOF);
`write` sends a buffer and empties it.

```blood show
fn connect(move cfg: ClientConfig, seed: [u8; 32], now: std.time.Timestamp, mut rx: std.bytes.Bytes, mut tx: std.bytes.Bytes) -> Session needs { Net } fails { Error } {
    defer Net.write(mut tx) // a step that fails leaves its alert in `tx`: send it on every way out
    loop (hs: TlsHandshake = TlsHandshake.client(move cfg, seed, now)) {
        match hs.step(mut rx, mut tx)? {
            Progress.Established { session, peer } => break session
            Progress.NeedMore { hs: waiting } => {
                Net.write(mut tx)
                if Net.read(mut rx) == 0 { fail Error.Truncated { at: waiting.abort() } }
                continue(waiting)
            }
        }
    }
}
```

`TlsHandshake.client` consumes its configuration without copying the trust store. To reuse one
configuration for several connections, build a `Client.from_config(move cfg)`, start each with
`client.handshake(seed, now)`, and call `client.close()` when done. In-flight handshakes keep the
shared roots alive independently of the client owner. Default ClientHello bytes still offer
X25519/P-256; `ClientConfig.groups` controls custom ordering and opt-in P-384 offers, with a key
share for the first group only. Servers with empty `ServerConfig.groups` now accept P-384 as
well as X25519 and P-256. Set `groups: [.X25519, .Secp256r1]` on the server to opt out.

Call `tx.reserve(tls.sealed_len(plain.len))` before `session.seal(plain, mut tx)`. Writes become
records of at most 16,384 content bytes. The receiver checks the 16,640-byte ciphertext ceiling
before opening, then the 16,385-byte inner limit **including** type and padding after
authentication.

`session.update_keys(.Requested, mut tx)` appends KeyUpdate under the current write key then
switches to the next at sequence zero; `.NotRequested` rotates only sending. `open` handles peer
updates, replying in `tx`; flush `tx` even with no app data. Writes rotate at 2²³ records; `open`
requests `KeyUpdate(update_requested)` once per epoch at 2²³ and fails `SeqOverflow`
(`internal_error`) before decrypting at 2²⁴ (§5.5).

A peer `KeyUpdate(update_requested)` is answered once. While its answer sits at `tx`'s tail
(`0 < tx.len() <= saved.len`, tag unsent), further requests ratchet the read key without a reply
(§4.6.3). `open` checks the saved answer's trailing 16-byte AEAD tag (or remaining suffix <16); partial drains
set `saved.len = tx.len()`; the note clears on full drain (`tx.len() == 0`), growth past
`saved.len`, another buffer with nonmatching tail, or an appended trailing record (`.Requested`,
`seal`, `seal_pair`, `seal_empty`, teardown).

A session ends with `close_notify` or `abort`. EOF before authenticated `close_notify` is
truncation: `mark_failed` wipes both keys and exhausts both sequence numbers in place, so later
`seal`/`open` fails `SeqOverflow`. On `open` failure, send the pending alert and abort.

```sh
blood map pkg/tls
blood test pkg/tls/
```

## Rules

- One namespace: free `priv fn` items share its one-owner rule; use clear names or file-local `priv fn Type.helper`. A test title matching a definition's (`test "be16"`) is `duplicate_definition`.
- Secrets use `std.crypto` constant-time helpers for compares, selects and copies, never bare `==`, `if` or table indexes; public values may take any time.
- Docs and tests cite the RFC section; it decides, both fixed in one commit.

## Record protection

Plain Blood with no C sources and no secret-indexed memory table
lookups. Both AES-GCM and ChaCha20-Poly1305 check the whole 16-byte tag in constant time with `ct_eq16` (stitched SIMD
`chacha20_poly1305_open` writes into `out`'s spare tail then calls `Bytes.truncate_zeroize` on tag
mismatch before returning).

## Using another TLS library

Only `http.HttpStream` and its helpers use the `http.Tls` service and can swap libraries via
another layer. Other HTTP clients/servers and `pkg/pg` call `pkg/tls` directly:
`http.ClientFetch`, `http.Client.Reactor`, `http.H2Socket`, `http.accept_tls`.

## CI verification coverage

These automated checks are not an independent audit. The push and pull request workflows do not run
for `compiler/**` changes, and they build with the pinned seed compiler. `compiler-release.yml` runs
`tools/binsec`, `tools/ctgrind`, `tools/wycheproof`, and `tools/tls-limbo` against the compiler
being released (all four are required gates for `release` and `publish`).

The automated cryptography workflows cover `std.crypto` and `pkg/tls` together (repo-wide counts,
not `pkg/tls`-only):

- **`tools/binsec`** (`.github/workflows/crypto-binsec.yml` and `.github/workflows/compiler-release.yml`):
  every target in `tools/binsec/targets.tsv` (`secure` checks covering `pkg/tls` and `std.crypto`,
  including secret erasure, plus `insecure` negative controls), run with BINSEC/Rel on the Linux baseline `x86-64` (SSE2) software
  path (6-way sharded in `compiler-release.yml`) with
  `BLOOD_LTO=off` in automated CI (`thin`/`full` are manual `workflow_dispatch` only). CPUID
  latches pin off AES-NI, PCLMULQDQ, and SHA-NI, and results hold only for the fixed public lengths tested.
  `x86-64-v3` (AVX2/BMI2) is outside `tools/binsec`.
- **`tools/ctgrind`** (`.github/workflows/crypto-ctgrind.yml` and `.github/workflows/compiler-release.yml`):
  33 fail-closed Valgrind Memcheck suites (covering `std.crypto` and `pkg/tls`; in those suites,
  only key setup and `*_seal` paths run with poisoned secrets, while `aes_gcm_open`,
  `chacha20_poly1305_open`, and `HalfConn.open` run with unpoisoned keys for functional round-trip
  and tampered-tag checks only; poisoned-secret `HalfConn.open` runs only inside the tracked capped
  `tls-record-open` suite below), 2 negative
  controls (branch and address taint), and a fail-closed zero-`div`/`idiv` `objdump` gate on Linux
  `x86-64` (plus `udiv`/`sdiv` on `aarch64-unknown-linux-gnu` via `--arm64-div`, and
  `// ctgrind:allow(...)` anchor resolution for `rsa_sign.blood`). Push and PR runs execute
  `x86-64-v3` with `BLOOD_LTO=off` (`generic` and `thin`/`full` LTO are manual `workflow_dispatch`
  only); automated `generic` coverage and `BLOOD_LTO=thin`/`full` run in the release workflow's
  `x86-64-v3`/`generic` × `off`/`thin`/`full` matrix. `tools/ctgrind` does not latch `__blood_cpuid_*`,
  so it executes whichever AES-NI, PCLMULQDQ, or SHA-NI path Valgrind and the runner CPU expose
  (`x86-64-v3` itself does not statically enable those instructions). It is dynamic taint analysis
  over executed inputs for secret-dependent branches and memory addresses, not an exhaustive proof.
  Both workflows also pass `--include-known-leaks` to run 4 tracked `pkg/tls` known-leak audit
  suites (`tls-ec-mul`, `tls-ecdsa-sign`, `tls-rsa-pss` — which exercises `rsa_pss_sign` /
  `rsa_pss_sign_message` and therefore `rsa_crt_sign` — and `tls-record-open`; see `tools/ctgrind/`
  for per-suite caps and baseline sites). Findings within their documented sites and error/context
  caps emit warnings and do not block; exceeding a cap, introducing an unexpected error, missing
  the completion marker, or crashing still fails the run.
- **`tools/wycheproof`** (`.github/workflows/crypto-wycheproof.yml` and `.github/workflows/compiler-release.yml`): 52 pinned C2SP Wycheproof
  files (38 calling `pkg/tls` verification/ECDH entry points directly — 12,735 executed, 299
  skipped, 13,034 total — and 14 targeting `std.crypto` primitives, with `ed25519` also verifying
  `publicKeyDer` via `tls.Cert.parse`; 14,963 executed, 506 skipped for unsupported parameters,
  15,469 total), plus the built-in BLAKE3 vector suite (105 checks; 15,068 executed across 53
  suites).
- **`tools/tls-limbo`** (`.github/workflows/crypto-limbo.yml` and `.github/workflows/compiler-release.yml`): pinned C2SP `x509-limbo` X.509
  path-validation suite (9,810 total, 9,762 run, 9,740 passing, 9 `skips.tsv` rules covering 48
  non-goal cases). The 22 `xfail.tsv` entries are 21 `false_accept` cases, where `pkg/tls`
  accepts a chain the suite rejects, and 1 `false_reject`. The file gives the reason for each.
- **Not in CI:** the BoringSSL BoGo shim in `tools/tls-bogo` (200 `DisabledTests`, 20 `XFailTests`)
  and 5 libFuzzer + ASan harnesses that aren't in the public repository yet. Argon2 is in none of
  the suites above.
- **Outside automated CI constant-time coverage:** hardware-accelerated `x86-64` paths are latched
  off in `tools/binsec` (and not guaranteed to execute in `tools/ctgrind`), dynamic `arm64`
  execution (including ARMv8 AES/PMULL) is not exercised by either constant-time gate (only the
  static `udiv`/`sdiv` gate runs via `ctgrind --arm64-div`), `x86-64-v3` is outside
  `tools/binsec`, `generic` and `thin`/`full` LTO in `tools/ctgrind` are release-only (not run on
  push/PR), and `thin`/`full` LTO in `tools/binsec` are manual `workflow_dispatch` only.

## Check the server against OpenSSL

To verify a `pkg/tls` server against OpenSSL 3 on loopback, run a `pkg/tls/io` `Handshake.server` listener on `127.0.0.1:8443` with a certificate chain and key for `example.test` (serving one connection at a time and sending `close_notify` after each handshake), then probe it from another terminal (Linux, OpenSSL 3):

```sh
for suite in TLS_AES_128_GCM_SHA256 TLS_AES_256_GCM_SHA384 TLS_CHACHA20_POLY1305_SHA256; do
  for group in X25519 P-256 P-384 P-521:P-256; do
    timeout 5s openssl s_client -connect 127.0.0.1:8443 -tls1_3 \
      -ciphersuites "$suite" -groups "$group" -alpn http/1.1 \
      -servername example.test -verify_hostname example.test \
      -CAfile root.pem -verify_return_error -brief -ign_eof </dev/null || exit 1
  done
done
```

`P-384` succeeds directly with the default server groups. `P-521:P-256` sends an unsupported
P-521 share first, so the server requests P-256 with a HelloRetryRequest.

## tls.awslc

AWS-LC TLS 1.3 client and server backend (`namespace tls.awslc`) implementing
[`tls.Tls`](https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/service.blood) via `tls.awslc.Sys` and `tls.awslc.Live` over a minimal C11
memory-BIO shim (`tls_shim.c`).

### Platform and native dependency

- **Pinned prebuilt archives (`Ffi.archives`):** `linux-x64`, `linux-arm64`, `macos-arm64`,
  `macos-x64`, `windows-x64`, `ios-arm64`, `ios-sim-arm64`, and `android-arm64`, from
  [`anomalyco/awslc`](https://github.com/anomalyco/awslc) (`v5.19.0-1`). Statically links
  symbol-prefixed `libanomaly_awslc_ssl` and `libanomaly_awslc_crypto` (no system OpenSSL, no
  dynamic `libssl`/`libcrypto`, and shares the exact same cache entry as `crypto.awslc`).

### Usage

Opt into native FFI explicitly on the dependency edge and provide both `tls.awslc.Sys` and
`tls.awslc.Live` at an authorized root. `tls.Tls` has no default layer, and `tls.awslc` never
silently falls back to `tls.Unaudited` or plaintext.

```blood show
Package {
    name: "my_app"
    caps: [.Fs, .Random]
    deps: [
        Dep { name: "tls", caps: [.Fs] },
        Dep { name: "tls.awslc", allow_ffi: true, caps: [.Fs, .Random] },
    ]
}
```

```blood show
provide { tls.awslc.Sys, tls.awslc.Live } {
    // Call tls.Tls operations with an explicit tls.TrustStore and timestamp.
}
```

### Trust boundary and capabilities

- **`allow_ffi: true`:** `tls_shim.c`, `libssl`, and `libcrypto` run as trusted native code with
  full host process privileges. Blood does not sandbox foreign libraries. Blood code in this
  package uses zero `std.Unsafe`, keeps every `Sys` operation `priv fn`, lists the exact 18
  `blood_tls_*` symbols with no wildcards, and holds opaque `@repr(transparent)` native handles
  solely inside `Live`'s mutex-guarded `std.SlotMap` (which owns slot generations, lease exclusion,
  deferred close, and context teardown).
- **`caps: [.Fs, .Random]`:** `.Fs` is forwarded solely to satisfy
  `Dep { name: "tls", caps: [.Fs] }` (used by `TrustStore.system()`); `tls.awslc` never requests
  `std.sys.Fs` and never reads `openssl.cnf` or default CA files. `.Random` declares OpenSSL's
  OS-seeded DRBG.

### Behavior and limits

- **Client and server, TLS 1.3 only, sans-I/O:** sets both minimum and maximum protocol version to TLS
  1.3 over memory BIOs, disables session caching (`SSL_SESS_CACHE_OFF`) and `SSL_OP_NO_TICKET`
  (any TLS 1.3 `NewSessionTicket` sent by a server is absorbed and discarded without caching or
  resumption), and restricts cipher suites, groups, and handshake signature schemes to variants
  representable in `tls.CipherSuite`, `tls.Group`, and the 6 `tls.SigScheme` variants supported by AWS-LC (`EcdsaP256Sha256`, `EcdsaP384Sha384`, `Ed25519`, `RsaPssRsaeSha{256,384,512}`; `RsaPssPss*` is not supported by AWS-LC and is rejected if passed explicitly). Offered
  `signature_algorithms` also append `tls.SIG_CERT_ONLY` (`rsa_pkcs1_sha256`, `rsa_pkcs1_sha384`,
  `rsa_pkcs1_sha512`) for certificate chains, never accepted in TLS 1.3 `CertificateVerify`.
- **No automatic AEAD key rotation:** unlike `tls.Unaudited`, `tls.awslc.Live` does not
  automatically rotate AEAD traffic keys at `2^23` records. Callers on very long connections must
  call `Tls.update_keys`.
- **Idle records and queued `KeyUpdate` records:** like `tls.Unaudited`, `Live` rejects more than
  32 consecutive inbound records or post-handshake messages delivering no application data
  (`Rule.UnexpectedMessage` at `Phase.Connected`, reset on non-empty inbound data or non-empty
  `seal_pair`; shim-enforced rejections send no fatal alert). As tested on OpenSSL 3.0.13, OpenSSL
  also enforces stricter caps of 4 consecutive warning alerts and 32 consecutive empty inbound
  records (neither reset by `seal_pair`). Because AWS-LC does not emit `SSL3_RT_INNER_CONTENT_TYPE`, unpadded empty application-data records (17-byte TLS 1.3 ciphertext) report `Data` with 0 bytes, while zero-padded empty application-data records report `Handled` (and still count toward the 32-record idle cap). Because OpenSSL 3.0.13 provides no public API to clear a
  pending `KeyUpdate` and flushes it before reading another post-handshake handshake record, `Live`
  flushes each `KeyUpdate(update_not_requested)` reply immediately and bounds the undrained
  `KeyUpdate` tail of `tx` to 32 records (864 B) rather than coalescing replies to 1 like
  `tls.Unaudited`, retiring the connection with `Rule.UnexpectedMessage` when a peer-requested reply
  would exceed that bound. Explicit `Tls.update_keys` calls (`.NotRequested` and `.Requested`) share
  the same 864 B tail bound: a pre-check before rotating the write key fails with
  `Rule.InternalError` and leaves the connection alive when `tx` cannot fit another 27 B record
  (drain `tx` before retrying), while unexpected oversized output after rotation skips draining,
  retires the connection, and fails with `Rule.InternalError`.
- **Server-side TLS 1.3:** `open_server` validates `ServerConfig` via `ServerConfig.validate`, loads Ed25519, P-256, P-384, and RSA (CRT) identities into one `SSL_CTX` per `tls.Server` (wiping `ServerConfig` on every exit path and freeing temporary `BIGNUM`s with `BN_clear_free`), disables session tickets (`SSL_CTX_set_num_tickets(0)`), selects identities by exact SNI then `*.` wildcard matching the client's `signature_algorithms` (falling back to `fallback` or failing `Rule.UnrecognizedName`), and selects ALPN in server-preference order (failing `Rule.NoApplicationProtocol` on no overlap). `accept` calls `SSL_new` and retains a reference to the native server context so `close_server` leaves already-accepted connections valid.
- **`seed` is ignored:** `open_client` and `accept` ignore `seed` because AWS-LC uses its own
  OS-seeded DRBG. It does not obey a mocked `std.sys.Random`.
- **No config, no default roots:** AWS-LC has no implicit `OPENSSL_CONF` / `openssl.cnf` loading
  and no `OSSL_LIB_CTX` or provider registry. Each connection gets its own `SSL_CTX` and explicit
  `X509_STORE`; the shim never calls default verify-path loaders, and clears `ERR_clear_error()` on
  entry and exit. Anchors come strictly from `TrustStore.anchors()`, and an empty store fails
  closed with `CertError.UnknownIssuer`.
- **SAN-only verification and explicit time:** checks `dNSName` and `iPAddress` SAN entries only
  (`X509_CHECK_FLAG_NEVER_CHECK_SUBJECT | X509_CHECK_FLAG_NO_PARTIAL_WILDCARDS`, no CN fallback),
  omits SNI for IPv4 and IPv6 literals, enables `X509_V_FLAG_PARTIAL_CHAIN` for pinned non-CA leaves
  and trusted intermediates, always rejects a `CA:TRUE` leaf at depth 0 (`CertError.CaAsLeaf` with
  unsent bytes discarded and no fatal alert, or `CertError.ExtendedKeyUsage` when its `keyUsage`
  lacks `digitalSignature`), and validates against `open_client`'s `now` timestamp (floored to whole
  Unix seconds).
- **`TrustStore` deny-set check:** when `roots.has_denied()` is true, `step` checks every
  certificate in `SSL_get0_verified_chain` (leaf through anchor) with `TrustStore.is_denied` before
  draining the outbound BIO. On a match, unsent bytes (including the client `Finished` flight) are
  discarded with no fatal alert sent, the connection is marked failed, and `step` fails with
  `Error.Cert { fault: .UnknownIssuer, depth }`. OpenSSL does not backtrack to an alternate chain
  when the selected verified chain contains a denied certificate; it fails closed instead.
- **Peer certificate framing:** every received TLS 1.3 `Certificate` entry (including unused extras)
  is checked for strict DER outer framing, `signatureAlgorithm` TLVs, and `BIT STRING` unused bits
  (not full `TBSCertificate` DER). RFC 8879 receive certificate compression is disabled when
  `SSL_OP_NO_RX_CERTIFICATE_COMPRESSION` is available.

### Verification

```sh
blood check pkg/tls/awslc/
blood lint pkg/tls/awslc/
blood test pkg/tls/awslc/awslc_tests.blood
```

## tls.io

> [!WARNING]
> **Blood TLS is early pre-alpha and unaudited. Do not use it in production.** APIs will change.
>
> `tls.io` wraps [Blood's TLS 1.3 implementation](pkg-tls). See the [security policy](https://github.com/anomalyco/blood/blob/v0.0.28/.github/SECURITY.md).

`tls.io` connects the sans-I/O TLS state machines in `pkg/tls` to non-blocking sockets. It owns each `std.os.Fd` until the handshake or stream closes.

### Handshake

Construct a client or server with `Handshake.client` or `Handshake.server`. The socket must already be non-blocking. Call `Handshake.drive` once after construction, then again each time the socket is ready. A drive at or after the deadline fails with `HandshakeError.Timeout`.

`Drive.Waiting` retains the handshake. `Drive.Open` returns an established `Stream`. `HandshakeError` is `Timeout`, `Io` (socket failure or EOF before the handshake finishes) or `Protocol` (TLS failure). Every failure closes the socket and wipes handshake state. `Handshake.close` does the same for a waiting handshake.

If your event loop owns the deadline, construct with `Handshake.client_manual` or `Handshake.server_manual` and call `Handshake.advance()` instead. The client timestamp still sets the time for certificate checks. Check the deadline before each advance and call `Handshake.close` on timeout. Manual handshakes have no internal deadline. Calling `drive` on one closes the socket and fails with `HandshakeError.Timeout`.

`advance` returns the same `Drive` states and fails with the original `tls.Error`. `Io { fault }` carries the socket's `std.sys.IoError`, `Truncated { at }` identifies the phase interrupted by EOF, and `Protocol { rule, at }` keeps the rejected rule and phase.

On `Waiting`, watch for writes if `Handshake.wants_write()` is true, otherwise reads. On `Open`, `Stream.alpn()` retains the selected protocol for the lifetime of the stream (`None` if none was negotiated).

Use `Handshake.borrow_fd` or `Stream.borrow_fd` to register the socket with `std.sys.Poll`. A borrowed descriptor is valid only while its owner is alive. Borrow again from the `Stream` after `Drive.Open`.

### Streams

`Stream.write` accepts plaintext when earlier ciphertext has drained. `Flow.Blocked` means the caller should wait for writable readiness and retry. `Flow.Moved` counts accepted plaintext. Even after `Flow.Moved`, check `Stream.wants_write()` and drain any pending ciphertext before closing. Receiving the peer’s `close_notify` closes only the peer’s write side (RFC 8446 §6.1), so the local side can still write application data until it sends its own `close_notify` with `Stream.shutdown_write` or the session fails closed.

`Stream.read` delivers at most one non-empty application-data record per call and leaves any further buffered records for the next call. It returns `Flow.Moved` for that record and `Flow.Blocked` once the socket has nothing more to give. A partial record reads on (`NeedMore`) and a record that carries no data is absorbed while reading continues, so one call delivers plaintext as soon as the socket completes a record; empty application records are progress and never become `Moved { n: 0 }`.

`Stream.read` drains ciphertext this stream queued first, but transmit backpressure never becomes `Flow.Blocked` while a buffered record can still be opened: a reciprocal KeyUpdate waiting for a writable socket must not hold back the data behind it. A caller therefore asks for writable readiness for as long as `Stream.wants_write()` is true after `Flow.Blocked`, and readable readiness always, because reads must keep arriving.

`Stream.read_buffered` opens only records already in the receive buffer and never reads the socket: it returns `Flow.Blocked` as soon as a complete record must arrive from the socket. A caller uses it to decode coalesced traffic while earlier ciphertext is still flushing. `Stream.flush` drains queued ciphertext without opening records or reading the socket; a send failure fails the session closed and drops the buffered ciphertext.

A peer's `KeyUpdate(update_requested)` is answered once by a `KeyUpdate(update_not_requested)`. While that answer is undrained and no application data is sealed behind it, further requests still ratchet the read key but append nothing, so a peer that alternates requests with data cannot grow the transmit buffer without bound. The note clears when a call begins with an empty transmit buffer (`open`, `update_keys`: the answer reached the socket) or when `seal` or `seal_empty` appends application data behind it, so the next request is answered with a fresh record.

`Stream.read` returns `Flow.Ended` after the peer's `close_notify` arrives; trailing bytes coalesced behind the alert are discarded (RFC 8446 §6.1), so a later receive cannot open them. A failure to drain queued ciphertext while handling `PeerClosed` returns `Flow.Failed { error }` and fails the session closed instead of reporting a clean end. TCP EOF without `close_notify` returns `Flow.Failed { error: tls.Error.Truncated { at: tls.Phase.Connected } }` and fails the session closed as well: both traffic secrets and keys are wiped and buffered ciphertext is dropped, so later reads, writes and `Stream.shutdown_write` all fail closed rather than writing into a dead connection. Socket send or receive failures fail the session closed and drop buffered ciphertext, so a retry cannot send the same application data twice. Protocol failures keep their `tls.Error` rule and best-effort alert, discard the rejected record from `rx`, and `Flow.Failed` carries socket failures as `tls.Error.Io { fault }` with the original kind and path.

Call `Stream.shutdown_write` for a clean local close. It queues `close_notify`, wipes the session immediately, and returns `Shutdown`: `Shutdown.Done` once `close_notify` was fully sent, the socket's write side was shut down, and the descriptor closed; `Shutdown.Pending { closing }` on backpressure, keeping the descriptor open so the caller can poll `Closing.borrow` and retry `Closing.finish` (or discard via `Closing.close` / `Shutdown.close`); or `Shutdown.Failed { error }` with the descriptor closed on a dead session, send failure, or shutdown failure (`Io { fault }` preserves the socket error).

`Stream.close` aborts the session and closes the descriptor without sending `close_notify`.

### Buffered socket I/O

`Wire.drain()` returns `Ok(true)` when the transmit buffer is empty, `Ok(false)` on backpressure, or `Err(tls.Error.Io { fault })`. A zero-byte send with bytes pending counts as a broken pipe. `Wire.receive()` appends ciphertext and returns `Flow`; here `Ended` means TCP EOF.

`Wire.wants_write()` reports unsent bytes (`pending_write()`, `sent_bytes()`, `buffered_read()` expose buffer counts; `queue_write()`, `queue_read()`, `take_read()`, and `clear_read()` move bytes in and out without exposing internal fields). `Wire.needs_recv()` is true only when the receive buffer is empty or holds a partial record; TLS can process a complete record or reject an invalid header immediately. Use `Wire.flush()` for a status-only drain; `Flush.Failed { error }` keeps the socket failure instead of a bare unit variant. `Wire.into_fd()` and `Stream.into_fd()` zeroize buffered bytes and return the socket without closing it.

### Verification

```sh
blood test pkg/tls/io/stream_tests.blood
blood lint pkg/tls/io
```

The tests use loopback sockets for partial writes, slowloris timeout, descriptor reuse, application data, `close_notify`, plaintext rejection and truncation.

## API

Generated with `blood map` and `blood show` from blood 0.0.28. Parameters borrow unless the signature says `mut` or `move`.

<div class="ref-start"></div>

## Structs

<div class="ref-item" id="tls-AeadKey"><a class="ref-name" href="#tls-AeadKey">tls.AeadKey</a><a class="ref-of" href="#of-tls-AeadKey">6 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/aead.blood#L24" target="_blank" rel="noopener" title="tls.AeadKey on GitHub">pkg/tls/aead.blood ↗</a></div>

```blood sig
pub struct tls.AeadKey
```

A record-protection key: the algorithm, its inline `[u8; 32]` key bytes (zero heap allocation,
AES-128 uses `key[0..16]` with trailing zeros), and an inline `std.crypto.AesGcmKey` (compact
AES round keys plus GHASH `H = E_K(0^128)`), behind TLS's linear `WipeGuard` so keys cannot
be silently dropped or implicitly copied and are volatile-zeroed directly in place.

<div class="ref-members" id="of-tls-AeadKey">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="tls-AeadKey-alg" data-of="tls.AeadKey"><a class="ref-name" href="#tls-AeadKey-alg">tls.AeadKey.alg</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/aead.blood#L43" target="_blank" rel="noopener" title="tls.AeadKey.alg on GitHub">pkg/tls/aead.blood ↗</a></div>

```blood sig
pub fn tls.AeadKey.alg(k: AeadKey) -> AeadAlg
```

<div class="ref-item" id="tls-AeadKey-new" data-of="tls.AeadKey"><a class="ref-name" href="#tls-AeadKey-new">tls.AeadKey.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/aead.blood#L37" target="_blank" rel="noopener" title="tls.AeadKey.new on GitHub">pkg/tls/aead.blood ↗</a></div>

```blood sig
pub fn tls.AeadKey.new(alg: AeadAlg, key: [u8]) -> AeadKey requires key.len == alg.key_len()
```

<div class="ref-item" id="tls-AeadKey-open" data-of="tls.AeadKey"><a class="ref-name" href="#tls-AeadKey-open">tls.AeadKey.open</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/aead.blood#L211" target="_blank" rel="noopener" title="tls.AeadKey.open on GitHub">pkg/tls/aead.blood ↗</a></div>

```blood sig
pub fn tls.AeadKey.open(k: AeadKey, nonce: [u8; 12], aad: [u8], sealed: [u8], mut out: std.bytes.Bytes) fails { BadTag }
```

`sealed` is ciphertext then tag (RFC 5116 §2.2). Appends the plaintext, or fails with `out`
as it was: a wrong tag, a `sealed` under 16 bytes, or one over `AEAD_MAX_SEALED` (a
`GCM_MAX_LEN` plaintext and its tag); the record layer holds a body to `RECORD_MAX_CIPHER`.

<div class="ref-item" id="tls-AeadKey-seal" data-of="tls.AeadKey"><a class="ref-name" href="#tls-AeadKey-seal">tls.AeadKey.seal</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/aead.blood#L203" target="_blank" rel="noopener" title="tls.AeadKey.seal on GitHub">pkg/tls/aead.blood ↗</a></div>

```blood sig
pub fn tls.AeadKey.seal(k: AeadKey, nonce: [u8; 12], aad: [u8], plain: [u8], mut out: std.bytes.Bytes) requires plain.len <= GCM_MAX_LEN
```

Appends the ciphertext, as long as `plain`, then the 16-byte tag (RFC 5116 §2.1).

<div class="ref-item" id="tls-AeadKey-wipe" data-of="tls.AeadKey"><a class="ref-name" href="#tls-AeadKey-wipe">tls.AeadKey.wipe</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/aead.blood#L83" target="_blank" rel="noopener" title="tls.AeadKey.wipe on GitHub">pkg/tls/aead.blood ↗</a></div>

```blood sig
pub fn tls.AeadKey.wipe(move k: AeadKey)
```

Zeroes `k` in place via `zeroize` before consuming its linear guard. Callers that borrowed
the local or hold an `owns_buf` wrapper should zeroize before moving (see `Secret32.wipe`).

<div class="ref-item" id="tls-AeadKey-zeroize" data-of="tls.AeadKey"><a class="ref-name" href="#tls-AeadKey-zeroize">tls.AeadKey.zeroize</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/aead.blood#L64" target="_blank" rel="noopener" title="tls.AeadKey.zeroize on GitHub">pkg/tls/aead.blood ↗</a></div>

```blood sig
pub fn tls.AeadKey.zeroize(mut k: AeadKey)
```

Overwrites `k`'s inline key bytes, compact round keys and GHASH subkey with zeros directly in
the caller's storage via volatile memset.

</div>

<div class="ref-item" id="tls-BadDer"><a class="ref-name" href="#tls-BadDer">tls.BadDer</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/types.blood#L516" target="_blank" rel="noopener" title="tls.BadDer on GitHub">pkg/tls/types.blood ↗</a></div>

```blood sig
pub struct tls.BadDer { at: u64 }
```

DER that is not canonical, at byte `at` of the buffer it was read from.

<div class="ref-item" id="tls-BadKeyShare"><a class="ref-name" href="#tls-BadKeyShare">tls.BadKeyShare</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/types.blood#L508" target="_blank" rel="noopener" title="tls.BadKeyShare on GitHub">pkg/tls/types.blood ↗</a></div>

```blood sig
pub struct tls.BadKeyShare { group: Group }
```

A peer's key share was refused (`Rule.BadKeyShare`).

<div class="ref-item" id="tls-BadServerName"><a class="ref-name" href="#tls-BadServerName">tls.BadServerName</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/types.blood#L528" target="_blank" rel="noopener" title="tls.BadServerName on GitHub">pkg/tls/types.blood ↗</a></div>

```blood sig
pub struct tls.BadServerName
```

A host that is neither a DNS name nor an IP literal.

<div class="ref-item" id="tls-BadSignature"><a class="ref-name" href="#tls-BadSignature">tls.BadSignature</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/types.blood#L512" target="_blank" rel="noopener" title="tls.BadSignature on GitHub">pkg/tls/types.blood ↗</a></div>

```blood sig
pub struct tls.BadSignature
```

A signature does not verify under the key it was checked with.

<div class="ref-item" id="tls-BadTag"><a class="ref-name" href="#tls-BadTag">tls.BadTag</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/types.blood#L504" target="_blank" rel="noopener" title="tls.BadTag on GitHub">pkg/tls/types.blood ↗</a></div>

```blood sig
pub struct tls.BadTag
```

The failures the layers under the handshake raise. Each is the payload of one `Error`
case without the `Phase`, which only the handshake knows and adds.
An AEAD refused a ciphertext: the tag did not match, and nothing was written.

<div class="ref-item" id="tls-Cert"><a class="ref-name" href="#tls-Cert">tls.Cert</a><a class="ref-of" href="#of-tls-Cert">3 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/x509.blood#L23" target="_blank" rel="noopener" title="tls.Cert on GitHub">pkg/tls/x509.blood ↗</a></div>

```blood sig
pub struct tls.Cert { tbs: std.bytes.Span, sig_alg: SigAlg, signature: std.bytes.Span, issuer: std.bytes.Span, subject: std.bytes.Span, not_before: i64, not_after: i64, spki: std.bytes.Span, key: PublicKey, ca: bool, path_len: std.Option<u8>, key_usage: std.Option<KeyUsage>, eku: std.Option<Eku>, san: std.Option<std.bytes.Span>, name_constraints: std.Option<std.bytes.Span>, .. }
```

One parsed certificate (§4.1): ranges of its DER, and the decoded fields the path rules read.

- `tbs: std.bytes.Span`: The whole TBSCertificate: the bytes its signature covers.
- `sig_alg: SigAlg`: signatureAlgorithm, which must equal the `signature` field inside the TBSCertificate (§4.1.1.2). A SHA-1 one is named here only on a trust anchor, whose own signature no path verifies.
- `signature: std.bytes.Span`: signatureValue: the bytes of the BIT STRING, which has no unused bits.
- `issuer: std.bytes.Span`: The whole issuer Name. Names are compared byte for byte, as webpki does.
- `not_before: i64`: Validity (§4.1.2.5), in Unix seconds, both ends inclusive.
- `spki: std.bytes.Span`: The whole SubjectPublicKeyInfo.
- `ca: bool`: basicConstraints (§4.2.1.9): `cA`, false when the extension is absent.
- `key_usage: std.Option<KeyUsage>`: `None` when the extension is absent, which restricts nothing.
- `san: std.Option<std.bytes.Span>`: The contents of the subjectAltName GeneralNames (§4.2.1.6).
- `name_constraints: std.Option<std.bytes.Span>`: The contents of the NameConstraints SEQUENCE (§4.2.1.10).

<div class="ref-members" id="of-tls-Cert">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="tls-Cert-parse" data-of="tls.Cert"><a class="ref-name" href="#tls-Cert-parse">tls.Cert.parse</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/x509.blood#L73" target="_blank" rel="noopener" title="tls.Cert.parse on GitHub">pkg/tls/x509.blood ↗</a></div>

```blood sig
pub fn tls.Cert.parse(der: [u8]) -> Cert fails { CertRejected }
```

Parses one certificate, `der` being exactly its bytes. Every failure is at depth 0; a caller
that knows the depth restates it. A SHA-1 signature is refused (`UnsupportedSignature`):
`Cert.parse_anchor` is the one reader that takes one. In the order checked:
`BadEncoding` for anything `DerReader` refuses, bytes left over, a grammar that is not
§4.1's (a repeated extension, an empty extensions list, a BIT STRING signature with unused
bits, an empty signature), or a profile rule the section that defines the field fixes (a
keyUsage that is empty, over nine significant bits, not minimal, or has encipherOnly or
decipherOnly without keyAgreement; a subject that is empty on a CA or without a critical
subjectAltName; a peer leaf or intermediate with a non-empty subject and critical
subjectAltName (webpki policy); a peer CA (`cA = TRUE`) with non-critical basicConstraints;
a validity whose end precedes its start; an empty subjectAltName rfc822Name,
dNSName or uniformResourceIdentifier; an Ed25519 signature of any length but 64 octets);
`NotVersion3` unless version is 2, an absent version being 0; `UnsupportedSignature` for an algorithm that is not
a `SigAlg` or whose two copies differ, where RSASSA-PSS is a `SigAlg` only with one hash for
the digest and for MGF1, a salt as long as that digest and trailer field 1 (RFC 4055 §3.1);
`UnsupportedKey` for a key that is not a `PublicKey`,
that `rsa_key_ok` or `ec_point_valid` refuses, or an Ed25519 key that is not 32 bytes;
`UnknownCriticalExtension` for a critical extension other than basicConstraints, keyUsage,
extKeyUsage, subjectAltName and nameConstraints.

<div class="ref-item" id="tls-Cert-parse_anchor" data-of="tls.Cert"><a class="ref-name" href="#tls-Cert-parse_anchor">tls.Cert.parse_anchor</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/x509.blood#L82" target="_blank" rel="noopener" title="tls.Cert.parse_anchor on GitHub">pkg/tls/x509.blood ↗</a></div>

```blood sig
pub fn tls.Cert.parse_anchor(der: [u8]) -> Cert fails { CertRejected }
```

Parses one certificate as a trust anchor (RFC 5280 §6.1.1 d): what `Cert.parse` takes, plus
legacy trust-store accommodations permitted by RFC 5280 that never apply to peer certificates:
a SHA-1 self-signature (§6.1 never verifies an anchor's own signature), a zero or negative
canonical DER serial number (§4.1.2.2 note, e.g. EC-ACC; plus a local compatibility
accommodation for serials over 20 octets), and an odd RSA public exponent `3 <= e < 2^33`
on a 2048..=8192-bit modulus (e.g. Starfield/GoDaddy Class 2 and NetLock Arany). MD5 is still
no `SigAlg`, and every leaf or intermediate still comes through strict `Cert.parse`.

<div class="ref-item" id="tls-Cert-sans" data-of="tls.Cert"><a class="ref-name" href="#tls-Cert-sans">tls.Cert.sans</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/x509/san.blood#L30" target="_blank" rel="noopener" title="tls.Cert.sans on GitHub">pkg/tls/x509/san.blood ↗</a></div>

```blood sig
pub fn tls.Cert.sans(cert: Cert, der: [u8]) -> Vec<Cert.San> fails { BadDer }
```

Returns supported names in certificate order, skipping other valid GeneralName forms.
An absent extension yields no entries. A present extension must be nonempty; every entry
is validated again against `der`, even when the SAN span did not come from `Cert.parse`.

</div>

<div class="ref-item" id="tls-CertAuthority"><a class="ref-name" href="#tls-CertAuthority">tls.CertAuthority</a><a class="ref-of" href="#of-tls-CertAuthority">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/x509/write.blood#L13" target="_blank" rel="noopener" title="tls.CertAuthority on GitHub">pkg/tls/x509/write.blood ↗</a></div>

```blood sig
pub struct tls.CertAuthority { common_name: str, key: [u8; 32], serial: [u8; 16], validity: CertValidity }
```

Caller-supplied inputs for a self-signed local authority.

<div class="ref-members" id="of-tls-CertAuthority">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="tls-CertAuthority-wipe" data-of="tls.CertAuthority"><a class="ref-name" href="#tls-CertAuthority-wipe">tls.CertAuthority.wipe</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/x509/write.blood#L15" target="_blank" rel="noopener" title="tls.CertAuthority.wipe on GitHub">pkg/tls/x509/write.blood ↗</a></div>

```blood sig
pub fn tls.CertAuthority.wipe(mut a: CertAuthority)
```

</div>

<div class="ref-item" id="tls-CertRejected"><a class="ref-name" href="#tls-CertRejected">tls.CertRejected</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/types.blood#L520" target="_blank" rel="noopener" title="tls.CertRejected on GitHub">pkg/tls/types.blood ↗</a></div>

```blood sig
pub struct tls.CertRejected { fault: CertError, depth: u8 }
```

A certificate path was refused, `depth` certificates above the leaf.

<div class="ref-item" id="tls-CertValidity"><a class="ref-name" href="#tls-CertValidity">tls.CertValidity</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/x509/write.blood#L11" target="_blank" rel="noopener" title="tls.CertValidity on GitHub">pkg/tls/x509/write.blood ↗</a></div>

```blood sig
pub struct tls.CertValidity { not_before: std.time.Timestamp, not_after: std.time.Timestamp }
```

Inclusive certificate validity boundaries. The encoder uses whole seconds.

<div class="ref-item" id="tls-Client"><a class="ref-name" href="#tls-Client">tls.Client</a><a class="ref-of" href="#of-tls-Client">5 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/types.blood#L993" target="_blank" rel="noopener" title="tls.Client on GitHub">pkg/tls/types.blood ↗</a></div>

```blood sig
pub linear struct tls.Client
```

A reusable client configuration. Each handshake shares its trust store instead of copying
every anchor. Close the client when no more handshakes are needed; in-flight handshakes keep
the roots alive until they finish or abort.

<div class="ref-members" id="of-tls-Client">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="tls-Client-close" data-of="tls.Client"><a class="ref-name" href="#tls-Client-close">tls.Client.close</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/handshake.blood#L885" target="_blank" rel="noopener" title="tls.Client.close on GitHub">pkg/tls/handshake.blood ↗</a></div>

```blood sig
pub fn tls.Client.close(move c: Client)
```

Releases this client's reference to its trust store. In-flight handshakes retain their own.

<div class="ref-item" id="tls-Client-from_config" data-of="tls.Client"><a class="ref-name" href="#tls-Client-from_config">tls.Client.from_config</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/handshake.blood#L860" target="_blank" rel="noopener" title="tls.Client.from_config on GitHub">pkg/tls/handshake.blood ↗</a></div>

```blood sig
pub fn tls.Client.from_config(move config: ClientConfig) -> Client
```

Takes ownership of a reusable client configuration without cloning its trust store.

<div class="ref-item" id="tls-Client-from_shared" data-of="tls.Client"><a class="ref-name" href="#tls-Client-from_shared">tls.Client.from_shared</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/handshake.blood#L849" target="_blank" rel="noopener" title="tls.Client.from_shared on GitHub">pkg/tls/handshake.blood ↗</a></div>

```blood sig
pub fn tls.Client.from_shared(move server_name: ServerName, move roots: std.sync.Shared<TrustStore>, move alpn: Vec<str>, move sig_schemes: Vec<SigScheme>, move groups: Vec<Group> = []) -> Client
```

Builds a reusable client around an existing shared trust store and one origin's connection
settings. The client consumes this handle as its own reference; other handles stay valid.
`groups` has the same offer order and default as `ClientConfig.groups`.

<div class="ref-item" id="tls-Client-handshake" data-of="tls.Client"><a class="ref-name" href="#tls-Client-handshake">tls.Client.handshake</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/handshake.blood#L866" target="_blank" rel="noopener" title="tls.Client.handshake on GitHub">pkg/tls/handshake.blood ↗</a></div>

```blood sig
pub fn tls.Client.handshake(c: Client, seed: [u8; 32], now: std.time.Timestamp) -> TlsHandshake
```

Starts a handshake that shares this client's trust store. The client remains usable for more
handshakes and must eventually be closed, independently of the handshakes it started.

<div class="ref-item" id="tls-Client-open" data-of="tls.Client"><a class="ref-name" href="#tls-Client-open">tls.Client.open</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/handshake.blood#L873" target="_blank" rel="noopener" title="tls.Client.open on GitHub">pkg/tls/handshake.blood ↗</a></div>

```blood sig
pub fn tls.Client.open(c: Client, seed: [u8; 32], now: std.time.Timestamp) -> Conn needs { Tls } fails { Error }
```

Starts a client handshake through the active `Tls` layer, sharing this client's trust store.
The client remains usable for more handshakes and must eventually be closed, independently of
the returned `Conn`.

</div>

<div class="ref-item" id="tls-ClientConfig"><a class="ref-name" href="#tls-ClientConfig">tls.ClientConfig</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/types.blood#L967" target="_blank" rel="noopener" title="tls.ClientConfig on GitHub">pkg/tls/types.blood ↗</a></div>

```blood sig
pub struct tls.ClientConfig { server_name: ServerName, roots: TrustStore, alpn: std.Vec<str>, sig_schemes: std.Vec<SigScheme>, groups: std.Vec<Group> }
```

What a client asks of one connection.

- `roots: TrustStore`: The anchors the server's certificate path must end at.
- `alpn: std.Vec<str>`: ALPN protocol names (RFC 7301) offered, most preferred first; none sends no extension.
- `sig_schemes: std.Vec<SigScheme>`: Signature schemes offered in `signature_algorithms`, most preferred first; empty offers `SIG_SCHEMES` in order.
- `groups: std.Vec<Group>`: Groups in offer order, with a share for the first. Empty offers `[.X25519, .Secp256r1]`.

<div class="ref-item" id="tls-Conn"><a class="ref-name" href="#tls-Conn">tls.Conn</a><a class="ref-of" href="#of-tls-Conn">4 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/service.blood#L34" target="_blank" rel="noopener" title="tls.Conn on GitHub">pkg/tls/service.blood ↗</a></div>

```blood sig
pub linear struct tls.Conn
```

Linear opaque handle to a TLS connection managed by a `Tls` layer.

Providers hold a `Conn.Issuer` and create, inspect, and consume handles via `Conn.mint`,
`Conn.parts`, and `Conn.into_parts`. Callers release every `Conn` once via `Tls.close_notify`
or `Tls.close`, including after a failed operation.

<div class="ref-members" id="of-tls-Conn">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="tls-Conn-abandon" data-of="tls.Conn"><a class="ref-name" href="#tls-Conn-abandon">tls.Conn.abandon</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/service.blood#L66" target="_blank" rel="noopener" title="tls.Conn.abandon on GitHub">pkg/tls/service.blood ↗</a></div>

```blood sig
pub fn tls.Conn.abandon(move c: Conn)
```

Discards `c` without contacting its provider.

Provider and orphan escape hatch only: this does not close or wipe a live slot. Any still-live
owning provider keeps the slot until its `provide` scope exits and wipes it.

<div class="ref-item" id="tls-Conn-into_parts" data-of="tls.Conn"><a class="ref-name" href="#tls-Conn-into_parts">tls.Conn.into_parts</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/service.blood#L53" target="_blank" rel="noopener" title="tls.Conn.into_parts on GitHub">pkg/tls/service.blood ↗</a></div>

```blood sig
pub fn tls.Conn.into_parts(move c: Conn, issuer: Conn.Issuer) -> Result<(u32, u32), Conn>
```

Consumes `c` and returns `Ok((slot, gen))` when `c` was minted by `issuer`, or `Err(c)`
unchanged on mismatch so callers do not silently drop a live handle and wrapping `Tls` layers
can forward it to an inner provider.

<div class="ref-item" id="tls-Conn-mint" data-of="tls.Conn"><a class="ref-name" href="#tls-Conn-mint">tls.Conn.mint</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/service.blood#L41" target="_blank" rel="noopener" title="tls.Conn.mint on GitHub">pkg/tls/service.blood ↗</a></div>

```blood sig
pub fn tls.Conn.mint(issuer: Conn.Issuer, slot: u32, gen: u32) -> Conn
```

Constructs a linear `Conn` stamped with `issuer` and `(slot, gen)`.

<div class="ref-item" id="tls-Conn-parts" data-of="tls.Conn"><a class="ref-name" href="#tls-Conn-parts">tls.Conn.parts</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/service.blood#L46" target="_blank" rel="noopener" title="tls.Conn.parts on GitHub">pkg/tls/service.blood ↗</a></div>

```blood sig
pub fn tls.Conn.parts(c: Conn, issuer: Conn.Issuer) -> Option<(u32, u32)>
```

Borrows `c` and returns `Some((slot, gen))` only when `c` was minted by `issuer`.

</div>

<div class="ref-item" id="tls-Conn-Issuer"><a class="ref-name" href="#tls-Conn-Issuer">tls.Conn.Issuer</a><a class="ref-of" href="#of-tls-Conn-Issuer">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/service.blood#L14" target="_blank" rel="noopener" title="tls.Conn.Issuer on GitHub">pkg/tls/service.blood ↗</a></div>

```blood sig
pub struct tls.Conn.Issuer
```

Unforgeable capability bound to one `Tls` provider instance's non-zero issuer ID.

Only `Conn.Issuer.next` constructs one, so a provider can mint and inspect only its own `Conn`
handles.

<div class="ref-members" id="of-tls-Conn-Issuer">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="tls-Conn-Issuer-id" data-of="tls.Conn.Issuer"><a class="ref-name" href="#tls-Conn-Issuer-id">tls.Conn.Issuer.id</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/service.blood#L25" target="_blank" rel="noopener" title="tls.Conn.Issuer.id on GitHub">pkg/tls/service.blood ↗</a></div>

```blood sig
pub fn tls.Conn.Issuer.id(issuer: Conn.Issuer) -> u64
```

Numeric issuer identifier for diagnostics; cannot be converted back into a `Conn.Issuer`.

<div class="ref-item" id="tls-Conn-Issuer-next" data-of="tls.Conn.Issuer"><a class="ref-name" href="#tls-Conn-Issuer-next">tls.Conn.Issuer.next</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/service.blood#L19" target="_blank" rel="noopener" title="tls.Conn.Issuer.next on GitHub">pkg/tls/service.blood ↗</a></div>

```blood sig
pub fn tls.Conn.Issuer.next() -> Conn.Issuer
```

Returns a fresh non-zero issuer capability from `std.sync.next_unique_id`, skipping `0`.

</div>

<div class="ref-item" id="tls-DerBits"><a class="ref-name" href="#tls-DerBits">tls.DerBits</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/der.blood#L245" target="_blank" rel="noopener" title="tls.DerBits on GitHub">pkg/tls/der.blood ↗</a></div>

```blood sig
pub struct tls.DerBits { bytes: std.bytes.Span, unused: u8 }
```

A BIT STRING's bytes and how many low bits of the last are unused.

<div class="ref-item" id="tls-DerItem"><a class="ref-name" href="#tls-DerItem">tls.DerItem</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/der.blood#L66" target="_blank" rel="noopener" title="tls.DerItem on GitHub">pkg/tls/der.blood ↗</a></div>

```blood sig
pub struct tls.DerItem { tag: u8, whole: std.bytes.Span, body: std.bytes.Span }
```

One value: its identifier octet, and where it and its contents sit in the buffer.

- `whole: std.bytes.Span`: Identifier, length and contents: the bytes a signature over the value covers.

<div class="ref-item" id="tls-DerReader"><a class="ref-name" href="#tls-DerReader">tls.DerReader</a><a class="ref-of" href="#of-tls-DerReader">8 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/der.blood#L76" target="_blank" rel="noopener" title="tls.DerReader on GitHub">pkg/tls/der.blood ↗</a></div>

```blood sig
pub struct tls.DerReader
```

A cursor over the values in one range of a buffer, `depth` constructed values deep. Its
offsets are in the buffer each call passes, which must hold the whole range.

<div class="ref-members" id="of-tls-DerReader">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="tls-DerReader-done" data-of="tls.DerReader"><a class="ref-name" href="#tls-DerReader-done">tls.DerReader.done</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/der.blood#L84" target="_blank" rel="noopener" title="tls.DerReader.done on GitHub">pkg/tls/der.blood ↗</a></div>

```blood sig
pub fn tls.DerReader.done(r: DerReader) -> bool
```

Whether every byte of the range has been read.

<div class="ref-item" id="tls-DerReader-enter" data-of="tls.DerReader"><a class="ref-name" href="#tls-DerReader-enter">tls.DerReader.enter</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/der.blood#L150" target="_blank" rel="noopener" title="tls.DerReader.enter on GitHub">pkg/tls/der.blood ↗</a></div>

```blood sig
pub fn tls.DerReader.enter(r: DerReader, item: DerItem) -> DerReader fails { BadDer }
```

A cursor over the contents of `item`, one level deeper than `r`. Refused: a primitive `item`
(bit 0x20 of its identifier clear), contents outside `item.whole`, a value outside `r`'s
range, and a depth past `DER_MAX_DEPTH`.

<div class="ref-item" id="tls-DerReader-expect" data-of="tls.DerReader"><a class="ref-name" href="#tls-DerReader-expect">tls.DerReader.expect</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/der.blood#L136" target="_blank" rel="noopener" title="tls.DerReader.expect on GitHub">pkg/tls/der.blood ↗</a></div>

```blood sig
pub fn tls.DerReader.expect(mut r: DerReader, src: [u8], tag: u8) -> DerItem fails { BadDer }
```

`next`, refusing any identifier but `tag`.

<div class="ref-item" id="tls-DerReader-finish" data-of="tls.DerReader"><a class="ref-name" href="#tls-DerReader-finish">tls.DerReader.finish</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/der.blood#L173" target="_blank" rel="noopener" title="tls.DerReader.finish on GitHub">pkg/tls/der.blood ↗</a></div>

```blood sig
pub fn tls.DerReader.finish(r: DerReader) fails { BadDer }
```

Fails unless the range is spent, at the first byte not read: a constructed value holds
nothing its grammar does not name.

<div class="ref-item" id="tls-DerReader-new" data-of="tls.DerReader"><a class="ref-name" href="#tls-DerReader-new">tls.DerReader.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/der.blood#L79" target="_blank" rel="noopener" title="tls.DerReader.new on GitHub">pkg/tls/der.blood ↗</a></div>

```blood sig
pub fn tls.DerReader.new(src: [u8]) -> DerReader requires src.len <= 0xffffffff
```

A cursor over all of `src`, at depth 0.

<div class="ref-item" id="tls-DerReader-next" data-of="tls.DerReader"><a class="ref-name" href="#tls-DerReader-next">tls.DerReader.next</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/der.blood#L101" target="_blank" rel="noopener" title="tls.DerReader.next on GitHub">pkg/tls/der.blood ↗</a></div>

```blood sig
pub fn tls.DerReader.next(mut r: DerReader, src: [u8]) -> DerItem fails { BadDer }
```

Reads the next value's header and steps over the whole value. Refused: a high tag number
(identifier & 0x1f == 0x1f, §8.1.2.4); a universal identifier no DER value has, that is EOC,
reserved tag number 15, or a constructed/primitive form its type forbids (§8.1.2, §10.2);
the indefinite length 0x80 and the reserved 0xff (§8.1.3); a length not in its shortest form,
that is the long form for a length under 128 or a leading zero length octet (§10.1); more than
four length octets; a header or contents that run past the range; and a `src` that does not
hold the range at all. With nothing left to read, refused at the end of the range. A refusal
leaves the cursor where it was.

<div class="ref-item" id="tls-DerReader-over" data-of="tls.DerReader"><a class="ref-name" href="#tls-DerReader-over">tls.DerReader.over</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/der.blood#L163" target="_blank" rel="noopener" title="tls.DerReader.over on GitHub">pkg/tls/der.blood ↗</a></div>

```blood sig
pub fn tls.DerReader.over(r: DerReader, body: std.bytes.Span) -> DerReader fails { BadDer }
```

A cursor over `body`, one level deeper than `r`: how the DER inside a primitive string is
read, an extension's value in its OCTET STRING or an RSA key in its BIT STRING (RFC 5280
§4.1). Refused, at the first byte of `body`, past `DER_MAX_DEPTH` or a `body` outside `r`'s
range.

<div class="ref-item" id="tls-DerReader-peek" data-of="tls.DerReader"><a class="ref-name" href="#tls-DerReader-peek">tls.DerReader.peek</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/der.blood#L88" target="_blank" rel="noopener" title="tls.DerReader.peek on GitHub">pkg/tls/der.blood ↗</a></div>

```blood sig
pub fn tls.DerReader.peek(r: DerReader, src: [u8]) -> Option<u8>
```

The identifier octet of the next value, or `None` at the end of the range or when `src`
does not hold it: how an OPTIONAL or DEFAULT field is told from its successor.

</div>

<div class="ref-item" id="tls-Eku"><a class="ref-name" href="#tls-Eku">tls.Eku</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/x509.blood#L19" target="_blank" rel="noopener" title="tls.Eku on GitHub">pkg/tls/x509.blood ↗</a></div>

```blood sig
pub struct tls.Eku { server_auth: bool, client_auth: bool, any_eku: bool }
```

extKeyUsage (§4.2.1.12), the purposes a path reads. For leaves and intermediates,
`any_eku` (`anyExtendedKeyUsage`) does not stand in for `server_auth`, as in OpenSSL and
rustls-webpki; on a trust anchor with an EKU extension present, either `server_auth` or
`any_eku` permits server authentication.

<div class="ref-item" id="tls-HalfConn"><a class="ref-name" href="#tls-HalfConn">tls.HalfConn</a><a class="ref-of" href="#of-tls-HalfConn">9 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/record.blood#L63" target="_blank" rel="noopener" title="tls.HalfConn on GitHub">pkg/tls/record.blood ↗</a></div>

```blood sig
pub struct tls.HalfConn
```

One direction of a connection under one traffic secret (§7.3): its key, its IV, and the
number of its next record (§5.3).

<div class="ref-members" id="of-tls-HalfConn">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="tls-HalfConn-from_secret" data-of="tls.HalfConn"><a class="ref-name" href="#tls-HalfConn-from_secret">tls.HalfConn.from_secret</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/record.blood#L68" target="_blank" rel="noopener" title="tls.HalfConn.from_secret on GitHub">pkg/tls/record.blood ↗</a></div>

```blood sig
pub fn tls.HalfConn.from_secret(suite: CipherSuite, secret: [u8]) -> HalfConn requires secret.len == suite.hash().len()
```

The keys a traffic secret stands for (§7.3), at sequence number 0:
key = HKDF-Expand-Label(secret, "key", "", key_length) and
iv = HKDF-Expand-Label(secret, "iv", "", 12), under the suite's hash.

<div class="ref-item" id="tls-HalfConn-is_spent" data-of="tls.HalfConn"><a class="ref-name" href="#tls-HalfConn-is_spent">tls.HalfConn.is_spent</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/record.blood#L116" target="_blank" rel="noopener" title="tls.HalfConn.is_spent on GitHub">pkg/tls/record.blood ↗</a></div>

```blood sig
pub fn tls.HalfConn.is_spent(h: HalfConn) -> bool
```

Whether this key has reached its soft record threshold for rotation (§5.5).

<div class="ref-item" id="tls-HalfConn-nonce" data-of="tls.HalfConn"><a class="ref-name" href="#tls-HalfConn-nonce">tls.HalfConn.nonce</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/record.blood#L121" target="_blank" rel="noopener" title="tls.HalfConn.nonce on GitHub">pkg/tls/record.blood ↗</a></div>

```blood sig
pub fn tls.HalfConn.nonce(h: HalfConn) -> [u8; 12]
```

The nonce of the next record (§5.3): the sequence number as 8 big-endian bytes, left-padded
with zeros to 12, XOR the IV.

<div class="ref-item" id="tls-HalfConn-open" data-of="tls.HalfConn"><a class="ref-name" href="#tls-HalfConn-open">tls.HalfConn.open</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/record.blood#L223" target="_blank" rel="noopener" title="tls.HalfConn.open on GitHub">pkg/tls/record.blood ↗</a></div>

```blood sig
pub fn tls.HalfConn.open(mut h: HalfConn, record: [u8], mut plain: std.bytes.Bytes) -> RecordKind fails { RuleBroken }
```

Opens `record`, exactly one record as `record_frame` measured it (header and body), appends
its content to `plain`, answers the content's real type and advances the sequence number
(§5.2). On any failure `plain` and the sequence number are as they were. In the order
checked: `BadRecord` unless the outer type is application_data and the header's length is the
body's; `SeqOverflow` when the sequence number reached `RECORD_READ_LIMIT` (or 2^64 - 1 once retired, §5.3, §5.5); `RecordOverflow` for a body over
`RECORD_MAX_CIPHER`; `BadRecordMac` for a body shorter than its 16-byte tag or one the AEAD
refuses; `RecordOverflow` when TLSInnerPlaintext, including padding, exceeds 2^14 + 1;
`BadRecord` for empty or all-zero inner plaintext, an unknown or forbidden type, or a
handshake or alert record with no content (§5.4).

<div class="ref-item" id="tls-HalfConn-rekey" data-of="tls.HalfConn"><a class="ref-name" href="#tls-HalfConn-rekey">tls.HalfConn.rekey</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/record.blood#L75" target="_blank" rel="noopener" title="tls.HalfConn.rekey on GitHub">pkg/tls/record.blood ↗</a></div>

```blood sig
pub fn tls.HalfConn.rekey(mut h: HalfConn, suite: CipherSuite, secret: [u8]) requires secret.len == suite.hash().len() && suite.aead() == h.key.alg()
```

First installation and all key updates use the same labels and reset the nonce (§7.3).

<div class="ref-item" id="tls-HalfConn-retire" data-of="tls.HalfConn"><a class="ref-name" href="#tls-HalfConn-retire">tls.HalfConn.retire</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/record.blood#L88" target="_blank" rel="noopener" title="tls.HalfConn.retire on GitHub">pkg/tls/record.blood ↗</a></div>

```blood sig
pub fn tls.HalfConn.retire(mut h: HalfConn)
```

Wipes `h`'s key and IV directly in place via volatile memset and exhausts its sequence number (§5.3).

<div class="ref-item" id="tls-HalfConn-seal" data-of="tls.HalfConn"><a class="ref-name" href="#tls-HalfConn-seal">tls.HalfConn.seal</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/record.blood#L209" target="_blank" rel="noopener" title="tls.HalfConn.seal on GitHub">pkg/tls/record.blood ↗</a></div>

```blood sig
pub fn tls.HalfConn.seal(mut h: HalfConn, kind: RecordKind, content: [u8], mut out: std.bytes.Bytes) requires content.len <= RECORD_MAX_PLAIN && rec_seal_allowed(kind, content.len > 0)
```

Appends one protected record carrying `content` as `kind` (§5.2) and advances the sequence
number: the header 0x17 0x03 0x03 and the length of what follows, then the AEAD of
TLSInnerPlaintext = `content` || `kind.code()` with no padding, under `nonce()`, the header
as additional data. Traps before a byte is written when `kind` is `ChangeCipherSpec`, when
`Handshake` or `Alert` is empty (§5, §5.4), or when the sequence number is at 2^64 - 1
(§5.3 forbids it from repeating).

<div class="ref-item" id="tls-HalfConn-seq" data-of="tls.HalfConn"><a class="ref-name" href="#tls-HalfConn-seq">tls.HalfConn.seq</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/record.blood#L113" target="_blank" rel="noopener" title="tls.HalfConn.seq on GitHub">pkg/tls/record.blood ↗</a></div>

```blood sig
pub fn tls.HalfConn.seq(h: HalfConn) -> u64
```

<div class="ref-item" id="tls-HalfConn-wipe" data-of="tls.HalfConn"><a class="ref-name" href="#tls-HalfConn-wipe">tls.HalfConn.wipe</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/record.blood#L108" target="_blank" rel="noopener" title="tls.HalfConn.wipe on GitHub">pkg/tls/record.blood ↗</a></div>

```blood sig
pub fn tls.HalfConn.wipe(move h: HalfConn)
```

Retires `h` in place (`retire`: wipes key and IV and exhausts the sequence number to
2^64 - 1) before consuming its linear key guard. Callers that borrowed the local or hold an
`owns_buf` wrapper should call `retire(mut h)` before moving (see `Secret32.wipe`).

</div>

<div class="ref-item" id="tls-Hmac"><a class="ref-name" href="#tls-Hmac">tls.Hmac</a><a class="ref-of" href="#of-tls-Hmac">8 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/sha2.blood#L130" target="_blank" rel="noopener" title="tls.Hmac on GitHub">pkg/tls/sha2.blood ↗</a></div>

```blood sig
pub struct tls.Hmac
```

A running HMAC (RFC 2104 §2) holding each `std.crypto.HmacSha*` state inline behind TLS's
linear `WipeGuard` (mirroring `Sha2`), so updates and wipes mutate the caller's storage in
place and states cannot be silently dropped or implicitly copied.

<div class="ref-members" id="of-tls-Hmac">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="tls-Hmac-alg" data-of="tls.Hmac"><a class="ref-name" href="#tls-Hmac-alg">tls.Hmac.alg</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/sha2.blood#L166" target="_blank" rel="noopener" title="tls.Hmac.alg on GitHub">pkg/tls/sha2.blood ↗</a></div>

```blood sig
pub fn tls.Hmac.alg(m: Hmac) -> HashAlg
```

<div class="ref-item" id="tls-Hmac-finish_into" data-of="tls.Hmac"><a class="ref-name" href="#tls-Hmac-finish_into">tls.Hmac.finish_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/sha2.blood#L180" target="_blank" rel="noopener" title="tls.Hmac.finish_into on GitHub">pkg/tls/sha2.blood ↗</a></div>

```blood sig
pub fn tls.Hmac.finish_into(m: Hmac, mut out: [u8]) requires out.len == m.alg().len()
```

Writes the MAC of everything absorbed so far to `out`, leaving `m` usable and wiping its
temporary forked inner and outer states.

<div class="ref-item" id="tls-Hmac-finish_into_wipe" data-of="tls.Hmac"><a class="ref-name" href="#tls-Hmac-finish_into_wipe">tls.Hmac.finish_into_wipe</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/sha2.blood#L231" target="_blank" rel="noopener" title="tls.Hmac.finish_into_wipe on GitHub">pkg/tls/sha2.blood ↗</a></div>

```blood sig
pub fn tls.Hmac.finish_into_wipe(mut m: Hmac, mut out: [u8]) requires out.len >= m.alg().len()
```

Commit a final MAC and wipe both key-derived hash states in place. As for Sha2, a caller
may use a maximum-size buffer: only the first `alg.len()` bytes receive the MAC.

<div class="ref-item" id="tls-Hmac-is_wiped" data-of="tls.Hmac"><a class="ref-name" href="#tls-Hmac-is_wiped">tls.Hmac.is_wiped</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/sha2.blood#L200" target="_blank" rel="noopener" title="tls.Hmac.is_wiped on GitHub">pkg/tls/sha2.blood ↗</a></div>

```blood sig
pub fn tls.Hmac.is_wiped(m: Hmac) -> bool
```

Whether `m`'s active key-derived states have been wiped in place.

<div class="ref-item" id="tls-Hmac-new" data-of="tls.Hmac"><a class="ref-name" href="#tls-Hmac-new">tls.Hmac.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/sha2.blood#L139" target="_blank" rel="noopener" title="tls.Hmac.new on GitHub">pkg/tls/sha2.blood ↗</a></div>

```blood sig
pub fn tls.Hmac.new(alg: HashAlg, key: [u8]) -> Hmac
```

Starts a running HMAC-`alg` keyed with `key` (delegating to `std.crypto.HmacSha*`).

<div class="ref-item" id="tls-Hmac-update" data-of="tls.Hmac"><a class="ref-name" href="#tls-Hmac-update">tls.Hmac.update</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/sha2.blood#L169" target="_blank" rel="noopener" title="tls.Hmac.update on GitHub">pkg/tls/sha2.blood ↗</a></div>

```blood sig
pub fn tls.Hmac.update(mut m: Hmac, data: [u8])
```

<div class="ref-item" id="tls-Hmac-wipe" data-of="tls.Hmac"><a class="ref-name" href="#tls-Hmac-wipe">tls.Hmac.wipe</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/sha2.blood#L223" target="_blank" rel="noopener" title="tls.Hmac.wipe on GitHub">pkg/tls/sha2.blood ↗</a></div>

```blood sig
pub fn tls.Hmac.wipe(move m: Hmac)
```

Zeroes `m` in place via `zeroize` before consuming its linear `WipeGuard`. Callers that
borrowed the local or hold an `owns_buf` wrapper should zeroize before moving (see `Secret32.wipe`).

<div class="ref-item" id="tls-Hmac-zeroize" data-of="tls.Hmac"><a class="ref-name" href="#tls-Hmac-zeroize">tls.Hmac.zeroize</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/sha2.blood#L190" target="_blank" rel="noopener" title="tls.Hmac.zeroize on GitHub">pkg/tls/sha2.blood ↗</a></div>

```blood sig
pub fn tls.Hmac.zeroize(mut m: Hmac)
```

Wipes both key-derived states of `m`'s active algorithm directly in the caller's storage.

</div>

<div class="ref-item" id="tls-io-Closing"><a class="ref-name" href="#tls-io-Closing">tls.io.Closing</a><a class="ref-of" href="#of-tls-io-Closing">4 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/io/stream.blood#L490" target="_blank" rel="noopener" title="tls.io.Closing on GitHub">pkg/tls/io/stream.blood ↗</a></div>

```blood sig
pub struct tls.io.Closing
```

Linear owner of a socket whose TLS session is already wiped and `close_notify` queued,
kept open on backpressure so the caller can poll for writability and call `Closing.finish`.

<div class="ref-members" id="of-tls-io-Closing">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="tls-io-Closing-borrow" data-of="tls.io.Closing"><a class="ref-name" href="#tls-io-Closing-borrow">tls.io.Closing.borrow</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/io/stream.blood#L503" target="_blank" rel="noopener" title="tls.io.Closing.borrow on GitHub">pkg/tls/io/stream.blood ↗</a></div>

```blood sig
pub fn tls.io.Closing.borrow(c: Closing) -> std.os.BorrowedFd from { c }
```

Borrows the socket for a poller while draining the queued `close_notify`.

<div class="ref-item" id="tls-io-Closing-close" data-of="tls.io.Closing"><a class="ref-name" href="#tls-io-Closing-close">tls.io.Closing.close</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/io/stream.blood#L509" target="_blank" rel="noopener" title="tls.io.Closing.close on GitHub">pkg/tls/io/stream.blood ↗</a></div>

```blood sig
pub fn tls.io.Closing.close(move c: Closing) needs { std.sys.Net }
```

Discards any remaining queued ciphertext and closes the socket without retrying.

<div class="ref-item" id="tls-io-Closing-finish" data-of="tls.io.Closing"><a class="ref-name" href="#tls-io-Closing-finish">tls.io.Closing.finish</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/io/stream.blood#L520" target="_blank" rel="noopener" title="tls.io.Closing.finish on GitHub">pkg/tls/io/stream.blood ↗</a></div>

```blood sig
pub fn tls.io.Closing.finish(move c: Closing) -> Shutdown needs { std.sys.Net }
```

Drains queued `close_notify` bytes. Returns `Done` after shutting down the write side and
closing the socket, `Pending` on backpressure with the socket still open, or `Failed` after
dropping queued ciphertext and closing the socket.

<div class="ref-item" id="tls-io-Closing-wants_write" data-of="tls.io.Closing"><a class="ref-name" href="#tls-io-Closing-wants_write">tls.io.Closing.wants_write</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/io/stream.blood#L506" target="_blank" rel="noopener" title="tls.io.Closing.wants_write on GitHub">pkg/tls/io/stream.blood ↗</a></div>

```blood sig
pub fn tls.io.Closing.wants_write(c: Closing) -> bool
```

True while the transmit buffer still holds unsent `close_notify` bytes.

</div>

<div class="ref-item" id="tls-io-Handshake"><a class="ref-name" href="#tls-io-Handshake">tls.io.Handshake</a><a class="ref-of" href="#of-tls-io-Handshake">13 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/io/stream.blood#L9" target="_blank" rel="noopener" title="tls.io.Handshake on GitHub">pkg/tls/io/stream.blood ↗</a></div>

```blood sig
pub struct tls.io.Handshake
```

<div class="ref-members" id="of-tls-io-Handshake">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="tls-io-Handshake-advance" data-of="tls.io.Handshake"><a class="ref-name" href="#tls-io-Handshake-advance">tls.io.Handshake.advance</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/io/stream.blood#L227" target="_blank" rel="noopener" title="tls.io.Handshake.advance on GitHub">pkg/tls/io/stream.blood ↗</a></div>

```blood sig
pub fn tls.io.Handshake.advance(move state: Handshake) -> Drive needs { std.sys.Net, tls.Tls } fails { tls.Error }
```

Drive under an external deadline, retaining the exact TLS failure and peer ALPN.

<div class="ref-item" id="tls-io-Handshake-borrow_fd" data-of="tls.io.Handshake"><a class="ref-name" href="#tls-io-Handshake-borrow_fd">tls.io.Handshake.borrow_fd</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/io/stream.blood#L141" target="_blank" rel="noopener" title="tls.io.Handshake.borrow_fd on GitHub">pkg/tls/io/stream.blood ↗</a></div>

```blood sig
pub fn tls.io.Handshake.borrow_fd(h: Handshake) -> std.os.BorrowedFd from { h }
```

<div class="ref-item" id="tls-io-Handshake-buffered_read" data-of="tls.io.Handshake"><a class="ref-name" href="#tls-io-Handshake-buffered_read">tls.io.Handshake.buffered_read</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/io/stream.blood#L152" target="_blank" rel="noopener" title="tls.io.Handshake.buffered_read on GitHub">pkg/tls/io/stream.blood ↗</a></div>

```blood sig
pub fn tls.io.Handshake.buffered_read(h: Handshake) -> u64
```

Number of unread ciphertext bytes buffered for this handshake.

<div class="ref-item" id="tls-io-Handshake-client" data-of="tls.io.Handshake"><a class="ref-name" href="#tls-io-Handshake-client">tls.io.Handshake.client</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/io/stream.blood#L113" target="_blank" rel="noopener" title="tls.io.Handshake.client on GitHub">pkg/tls/io/stream.blood ↗</a></div>

```blood sig
pub fn tls.io.Handshake.client(move config: tls.ClientConfig, move fd: std.os.Fd, seed: [u8; 32], now: std.time.Timestamp, now_ms: u64, timeout_ms: u64) -> Handshake needs { std.sys.Net, tls.Tls } fails { tls.Error }
```

One-shot constructor consuming `config`. Use `from_client` to reuse a `tls.Client`.
Closes `fd` on failure.

<div class="ref-item" id="tls-io-Handshake-client_manual" data-of="tls.io.Handshake"><a class="ref-name" href="#tls-io-Handshake-client_manual">tls.io.Handshake.client_manual</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/io/stream.blood#L65" target="_blank" rel="noopener" title="tls.io.Handshake.client_manual on GitHub">pkg/tls/io/stream.blood ↗</a></div>

```blood sig
pub fn tls.io.Handshake.client_manual(move config: tls.ClientConfig, move fd: std.os.Fd, seed: [u8; 32], now: std.time.Timestamp) -> Handshake needs { std.sys.Net, tls.Tls } fails { tls.Error }
```

One-shot constructor consuming `config`. Use `from_client_manual` to reuse a `tls.Client`.
The timestamp is for certificate validation, independent of the caller's deadline. Closes `fd`
on failure.

<div class="ref-item" id="tls-io-Handshake-close" data-of="tls.io.Handshake"><a class="ref-name" href="#tls-io-Handshake-close">tls.io.Handshake.close</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/io/stream.blood#L200" target="_blank" rel="noopener" title="tls.io.Handshake.close on GitHub">pkg/tls/io/stream.blood ↗</a></div>

```blood sig
pub fn tls.io.Handshake.close(move hs: Handshake) needs { std.sys.Net, tls.Tls }
```

Aborts an incomplete handshake and closes its socket. Safe for either role and for a peer that
never sent anything.

<div class="ref-item" id="tls-io-Handshake-drive" data-of="tls.io.Handshake"><a class="ref-name" href="#tls-io-Handshake-drive">tls.io.Handshake.drive</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/io/stream.blood#L209" target="_blank" rel="noopener" title="tls.io.Handshake.drive on GitHub">pkg/tls/io/stream.blood ↗</a></div>

```blood sig
pub fn tls.io.Handshake.drive(move state: Handshake, now_ms: u64) -> Drive needs { std.sys.Net, tls.Tls } fails { HandshakeError }
```

A missing (manual) or expired deadline closes the socket and fails with Timeout.
EAGAIN returns the waiting state; EOF before establishment is an I/O failure.
A TLS refusal is Protocol. Flush any alert best-effort before closing.

<div class="ref-item" id="tls-io-Handshake-from_client" data-of="tls.io.Handshake"><a class="ref-name" href="#tls-io-Handshake-from_client">tls.io.Handshake.from_client</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/io/stream.blood#L128" target="_blank" rel="noopener" title="tls.io.Handshake.from_client on GitHub">pkg/tls/io/stream.blood ↗</a></div>

```blood sig
pub fn tls.io.Handshake.from_client(client: tls.Client, move fd: std.os.Fd, seed: [u8; 32], now: std.time.Timestamp, now_ms: u64, timeout_ms: u64) -> Handshake needs { std.sys.Net, tls.Tls } fails { tls.Error }
```

Deadline-enforcing counterpart to `from_client_manual`; borrows rather than consumes `client`.
Closes `fd` on failure.

<div class="ref-item" id="tls-io-Handshake-from_client_manual" data-of="tls.io.Handshake"><a class="ref-name" href="#tls-io-Handshake-from_client_manual">tls.io.Handshake.from_client_manual</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/io/stream.blood#L88" target="_blank" rel="noopener" title="tls.io.Handshake.from_client_manual on GitHub">pkg/tls/io/stream.blood ↗</a></div>

```blood sig
pub fn tls.io.Handshake.from_client_manual(client: tls.Client, move fd: std.os.Fd, seed: [u8; 32], now: std.time.Timestamp) -> Handshake needs { std.sys.Net, tls.Tls } fails { tls.Error }
```

Borrows a reusable client configuration, sharing its trust store with the new handshake.
The caller keeps the client and can start more handshakes before or after closing this one.
Closes `fd` on failure.

<div class="ref-item" id="tls-io-Handshake-pending_write" data-of="tls.io.Handshake"><a class="ref-name" href="#tls-io-Handshake-pending_write">tls.io.Handshake.pending_write</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/io/stream.blood#L149" target="_blank" rel="noopener" title="tls.io.Handshake.pending_write on GitHub">pkg/tls/io/stream.blood ↗</a></div>

```blood sig
pub fn tls.io.Handshake.pending_write(h: Handshake) -> u64
```

Number of unsent ciphertext bytes buffered for this handshake.

<div class="ref-item" id="tls-io-Handshake-server" data-of="tls.io.Handshake"><a class="ref-name" href="#tls-io-Handshake-server">tls.io.Handshake.server</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/io/stream.blood#L99" target="_blank" rel="noopener" title="tls.io.Handshake.server on GitHub">pkg/tls/io/stream.blood ↗</a></div>

```blood sig
pub fn tls.io.Handshake.server(server: tls.Server, move fd: std.os.Fd, seed: [u8; 32], now_ms: u64, timeout_ms: u64) -> Handshake needs { std.sys.Net, tls.Tls } fails { tls.Error }
```

Deadline-enforcing server handshake constructor. Closes `fd` on failure.

<div class="ref-item" id="tls-io-Handshake-server_manual" data-of="tls.io.Handshake"><a class="ref-name" href="#tls-io-Handshake-server_manual">tls.io.Handshake.server_manual</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/io/stream.blood#L53" target="_blank" rel="noopener" title="tls.io.Handshake.server_manual on GitHub">pkg/tls/io/stream.blood ↗</a></div>

```blood sig
pub fn tls.io.Handshake.server_manual(server: tls.Server, move fd: std.os.Fd, seed: [u8; 32]) -> Handshake needs { std.sys.Net, tls.Tls } fails { tls.Error }
```

For callers enforcing their own deadline with Handshake.advance. Closes `fd` on failure.

<div class="ref-item" id="tls-io-Handshake-wants_write" data-of="tls.io.Handshake"><a class="ref-name" href="#tls-io-Handshake-wants_write">tls.io.Handshake.wants_write</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/io/stream.blood#L146" target="_blank" rel="noopener" title="tls.io.Handshake.wants_write on GitHub">pkg/tls/io/stream.blood ↗</a></div>

```blood sig
pub fn tls.io.Handshake.wants_write(h: Handshake) -> bool from { h }
```

Whether the handshake still has ciphertext to flush before it can read: a caller watching the
socket asks for writable readiness exactly while this is true, and for readable readiness after.

</div>

<div class="ref-item" id="tls-io-Stream"><a class="ref-name" href="#tls-io-Stream">tls.io.Stream</a><a class="ref-of" href="#of-tls-io-Stream">20 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/io/stream.blood#L16" target="_blank" rel="noopener" title="tls.io.Stream on GitHub">pkg/tls/io/stream.blood ↗</a></div>

```blood sig
pub struct tls.io.Stream
```

<div class="ref-members" id="of-tls-io-Stream">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="tls-io-Stream-alpn" data-of="tls.io.Stream"><a class="ref-name" href="#tls-io-Stream-alpn">tls.io.Stream.alpn</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/io/stream.blood#L169" target="_blank" rel="noopener" title="tls.io.Stream.alpn on GitHub">pkg/tls/io/stream.blood ↗</a></div>

```blood sig
pub fn tls.io.Stream.alpn(s: Stream) -> Option<str>
```

Negotiated ALPN protocol for the lifetime of this stream, or `None` if omitted.

<div class="ref-item" id="tls-io-Stream-borrow_fd" data-of="tls.io.Stream"><a class="ref-name" href="#tls-io-Stream-borrow_fd">tls.io.Stream.borrow_fd</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/io/stream.blood#L142" target="_blank" rel="noopener" title="tls.io.Stream.borrow_fd on GitHub">pkg/tls/io/stream.blood ↗</a></div>

```blood sig
pub fn tls.io.Stream.borrow_fd(s: Stream) -> std.os.BorrowedFd from { s }
```

<div class="ref-item" id="tls-io-Stream-buffered_read" data-of="tls.io.Stream"><a class="ref-name" href="#tls-io-Stream-buffered_read">tls.io.Stream.buffered_read</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/io/stream.blood#L188" target="_blank" rel="noopener" title="tls.io.Stream.buffered_read on GitHub">pkg/tls/io/stream.blood ↗</a></div>

```blood sig
pub fn tls.io.Stream.buffered_read(s: Stream) -> u64
```

Number of unread ciphertext bytes buffered for this stream.

<div class="ref-item" id="tls-io-Stream-close" data-of="tls.io.Stream"><a class="ref-name" href="#tls-io-Stream-close">tls.io.Stream.close</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/io/stream.blood#L609" target="_blank" rel="noopener" title="tls.io.Stream.close on GitHub">pkg/tls/io/stream.blood ↗</a></div>

```blood sig
pub fn tls.io.Stream.close(move s: Stream) needs { std.sys.Net, tls.Tls }
```

Releases the connection and closes the descriptor. It deliberately does not synthesize
close_notify; callers that need a clean TLS close call shutdown_write first.

<div class="ref-item" id="tls-io-Stream-close_notify" data-of="tls.io.Stream"><a class="ref-name" href="#tls-io-Stream-close_notify">tls.io.Stream.close_notify</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/io/stream.blood#L580" target="_blank" rel="noopener" title="tls.io.Stream.close_notify on GitHub">pkg/tls/io/stream.blood ↗</a></div>

```blood sig
pub fn tls.io.Stream.close_notify(move s: Stream) -> Wire needs { tls.Tls }
```

Queues `close_notify` when the connection is alive, wipes and releases it, clears unread
receive bytes, and returns the underlying `Wire` without shutting down or closing the socket.
Use this when a caller must flush `close_notify` while keeping the socket open to read raw peer
bytes; otherwise call `Stream.shutdown_write`.

<div class="ref-item" id="tls-io-Stream-flush" data-of="tls.io.Stream"><a class="ref-name" href="#tls-io-Stream-flush">tls.io.Stream.flush</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/io/stream.blood#L482" target="_blank" rel="noopener" title="tls.io.Stream.flush on GitHub">pkg/tls/io/stream.blood ↗</a></div>

```blood sig
pub fn tls.io.Stream.flush(mut s: Stream) -> Flush needs { std.sys.Net, tls.Tls }
```

Drains ciphertext this stream queued without reading the socket. A send failure fails the
session closed and drops buffered ciphertext, so its plaintext can never be sealed twice.

<div class="ref-item" id="tls-io-Stream-from_conn" data-of="tls.io.Stream"><a class="ref-name" href="#tls-io-Stream-from_conn">tls.io.Stream.from_conn</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/io/stream.blood#L157" target="_blank" rel="noopener" title="tls.io.Stream.from_conn on GitHub">pkg/tls/io/stream.blood ↗</a></div>

```blood sig
pub fn tls.io.Stream.from_conn(move wire: Wire, move conn: tls.Conn, alpn: Option<str>) -> Stream needs { tls.Tls }
```

Wraps an already-established TLS connection and its buffered socket. The stream inherits
`is_alive()` and `peer_closed()` from `conn`; when `peer_closed` is already true, any trailing
buffered receive bytes are discarded (RFC 8446 §6.1).

<div class="ref-item" id="tls-io-Stream-into_fd" data-of="tls.io.Stream"><a class="ref-name" href="#tls-io-Stream-into_fd">tls.io.Stream.into_fd</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/io/stream.blood#L601" target="_blank" rel="noopener" title="tls.io.Stream.into_fd on GitHub">pkg/tls/io/stream.blood ↗</a></div>

```blood sig
pub fn tls.io.Stream.into_fd(move s: Stream) -> std.os.Fd needs { tls.Tls }
```

Releases the connection, wipes buffered bytes, and returns the underlying socket without closing it.

<div class="ref-item" id="tls-io-Stream-is_alive" data-of="tls.io.Stream"><a class="ref-name" href="#tls-io-Stream-is_alive">tls.io.Stream.is_alive</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/io/stream.blood#L172" target="_blank" rel="noopener" title="tls.io.Stream.is_alive on GitHub">pkg/tls/io/stream.blood ↗</a></div>

```blood sig
pub fn tls.io.Stream.is_alive(s: Stream) -> bool
```

True while the underlying TLS connection has not failed closed.

<div class="ref-item" id="tls-io-Stream-needs_recv" data-of="tls.io.Stream"><a class="ref-name" href="#tls-io-Stream-needs_recv">tls.io.Stream.needs_recv</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/io/stream.blood#L191" target="_blank" rel="noopener" title="tls.io.Stream.needs_recv on GitHub">pkg/tls/io/stream.blood ↗</a></div>

```blood sig
pub fn tls.io.Stream.needs_recv(s: Stream) -> bool
```

True when no complete TLS record (or invalid header) is already buffered in the receive buffer.

<div class="ref-item" id="tls-io-Stream-peer_closed" data-of="tls.io.Stream"><a class="ref-name" href="#tls-io-Stream-peer_closed">tls.io.Stream.peer_closed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/io/stream.blood#L175" target="_blank" rel="noopener" title="tls.io.Stream.peer_closed on GitHub">pkg/tls/io/stream.blood ↗</a></div>

```blood sig
pub fn tls.io.Stream.peer_closed(s: Stream) -> bool
```

True once the peer's `close_notify` alert has been received.

<div class="ref-item" id="tls-io-Stream-pending_write" data-of="tls.io.Stream"><a class="ref-name" href="#tls-io-Stream-pending_write">tls.io.Stream.pending_write</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/io/stream.blood#L181" target="_blank" rel="noopener" title="tls.io.Stream.pending_write on GitHub">pkg/tls/io/stream.blood ↗</a></div>

```blood sig
pub fn tls.io.Stream.pending_write(s: Stream) -> u64
```

Number of unsent ciphertext bytes buffered for this stream.

<div class="ref-item" id="tls-io-Stream-read" data-of="tls.io.Stream"><a class="ref-name" href="#tls-io-Stream-read">tls.io.Stream.read</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/io/stream.blood#L361" target="_blank" rel="noopener" title="tls.io.Stream.read on GitHub">pkg/tls/io/stream.blood ↗</a></div>

```blood sig
pub fn tls.io.Stream.read(move s: Stream, mut plain: std.bytes.Bytes) -> (Stream, Flow) needs { std.sys.Net, tls.Tls }
```

Opens records until one yields application data, the peer closes, or the socket has nothing
more to give. At most one non-empty application-data record is delivered per call: records
already buffered behind it stay in `rx` for the next call. Partial records read on until the
socket finishes them, and records that carry no data (a ticket, a KeyUpdate, an empty record)
are absorbed and reading continues, so a quiet peer costs no extra call.

Ciphertext this session queued for the socket drains first, but backpressure on it never hides
a record that can still be opened: a reciprocal KeyUpdate waiting for a writable socket does
not hold back the data behind it. Only a drain failure ends the read.

TCP EOF without a prior close_notify is truncation and therefore Failed, never Ended, and it
ends the session: it wipes both directions' keys and throws away buffered ciphertext, so every
later read, write and shutdown_write fails closed rather than writing into a dead connection.

Blocked means the socket has nothing more to give. A caller waiting for readiness asks for
writable readiness for as long as `Stream.wants_write()` is true and readable readiness
always: a session with a queued KeyUpdate needs a writable socket before its peer hears it,
but reads must keep arriving.

<div class="ref-item" id="tls-io-Stream-read_buffered" data-of="tls.io.Stream"><a class="ref-name" href="#tls-io-Stream-read_buffered">tls.io.Stream.read_buffered</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/io/stream.blood#L370" target="_blank" rel="noopener" title="tls.io.Stream.read_buffered on GitHub">pkg/tls/io/stream.blood ↗</a></div>

```blood sig
pub fn tls.io.Stream.read_buffered(move s: Stream, mut plain: std.bytes.Bytes) -> (Stream, Flow) needs { std.sys.Net, tls.Tls }
```

Opens only records already buffered in `wire.rx`, never reading the socket. Returns
`Flow.Moved` when a buffered record delivered plaintext, `Flow.Blocked` when a complete record
must still arrive, and `Flow.Failed` after a failed drain or a rejected record. A drain error
fails the session closed, so a retry cannot reuse a dead session's keys. A caller uses this to
decode coalesced traffic while earlier ciphertext is still flushing.

<div class="ref-item" id="tls-io-Stream-readable" data-of="tls.io.Stream"><a class="ref-name" href="#tls-io-Stream-readable">tls.io.Stream.readable</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/io/stream.blood#L194" target="_blank" rel="noopener" title="tls.io.Stream.readable on GitHub">pkg/tls/io/stream.blood ↗</a></div>

```blood sig
pub fn tls.io.Stream.readable(s: Stream) -> u64 needs { std.sys.Net } fails { std.sys.IoError }
```

Reports bytes immediately readable from the underlying socket.

<div class="ref-item" id="tls-io-Stream-sent_bytes" data-of="tls.io.Stream"><a class="ref-name" href="#tls-io-Stream-sent_bytes">tls.io.Stream.sent_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/io/stream.blood#L185" target="_blank" rel="noopener" title="tls.io.Stream.sent_bytes on GitHub">pkg/tls/io/stream.blood ↗</a></div>

```blood sig
pub fn tls.io.Stream.sent_bytes(s: Stream) -> u64
```

Cumulative ciphertext bytes written since the last full drain (matches `Wire.sent_bytes`;
may exceed the underlying transmit buffer length after compaction).

<div class="ref-item" id="tls-io-Stream-shutdown_write" data-of="tls.io.Stream"><a class="ref-name" href="#tls-io-Stream-shutdown_write">tls.io.Stream.shutdown_write</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/io/stream.blood#L590" target="_blank" rel="noopener" title="tls.io.Stream.shutdown_write on GitHub">pkg/tls/io/stream.blood ↗</a></div>

```blood sig
pub fn tls.io.Stream.shutdown_write(move s: Stream) -> Shutdown needs { std.sys.Net, tls.Tls }
```

Queues `close_notify`, wipes the connection immediately, and drains the transmit buffer.
`Done` means `close_notify` was fully sent, the write side was shut down, and the socket was
closed. Backpressure returns `Pending { closing }` with the socket kept open for retry via
`Closing.finish`. A dead connection or socket error closes the socket and returns `Failed`.

<div class="ref-item" id="tls-io-Stream-wants_write" data-of="tls.io.Stream"><a class="ref-name" href="#tls-io-Stream-wants_write">tls.io.Stream.wants_write</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/io/stream.blood#L178" target="_blank" rel="noopener" title="tls.io.Stream.wants_write on GitHub">pkg/tls/io/stream.blood ↗</a></div>

```blood sig
pub fn tls.io.Stream.wants_write(s: Stream) -> bool from { s }
```

True while ciphertext remains to flush, even after a write accepted all plaintext.

<div class="ref-item" id="tls-io-Stream-write" data-of="tls.io.Stream"><a class="ref-name" href="#tls-io-Stream-write">tls.io.Stream.write</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/io/stream.blood#L442" target="_blank" rel="noopener" title="tls.io.Stream.write on GitHub">pkg/tls/io/stream.blood ↗</a></div>

```blood sig
pub fn tls.io.Stream.write(move s: Stream, plain: [u8]) -> (Stream, Flow) needs { std.sys.Net, tls.Tls }
```

Accepts plaintext only when earlier ciphertext has drained. Receiving the peer's close_notify
closes only its write side (RFC 8446 §6.1), so the local side keeps writing until it sends its
own close_notify. Once close_notify is queued, no further application record can be written.

<div class="ref-item" id="tls-io-Stream-write_pair" data-of="tls.io.Stream"><a class="ref-name" href="#tls-io-Stream-write_pair">tls.io.Stream.write_pair</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/io/stream.blood#L448" target="_blank" rel="noopener" title="tls.io.Stream.write_pair on GitHub">pkg/tls/io/stream.blood ↗</a></div>

```blood sig
pub fn tls.io.Stream.write_pair(move s: Stream, head: [u8], body: [u8]) -> (Stream, Flow) needs { std.sys.Net, tls.Tls }
```

Coalesces `head` and `body` into consecutive TLS records and flushes them in a single
`wire.drain()` `send`, preserving backpressure and error semantics.

</div>

<div class="ref-item" id="tls-io-Wire"><a class="ref-name" href="#tls-io-Wire">tls.io.Wire</a><a class="ref-of" href="#of-tls-io-Wire">19 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/io/wire.blood#L19" target="_blank" rel="noopener" title="tls.io.Wire on GitHub">pkg/tls/io/wire.blood ↗</a></div>

```blood sig
pub struct tls.io.Wire
```

<div class="ref-members" id="of-tls-io-Wire">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="tls-io-Wire-borrow" data-of="tls.io.Wire"><a class="ref-name" href="#tls-io-Wire-borrow">tls.io.Wire.borrow</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/io/wire.blood#L32" target="_blank" rel="noopener" title="tls.io.Wire.borrow on GitHub">pkg/tls/io/wire.blood ↗</a></div>

```blood sig
pub fn tls.io.Wire.borrow(w: Wire) -> std.os.BorrowedFd from { w }
```

Borrows the socket for a poller. The `Wire` owner remains responsible for closing it.

<div class="ref-item" id="tls-io-Wire-buffered_read" data-of="tls.io.Wire"><a class="ref-name" href="#tls-io-Wire-buffered_read">tls.io.Wire.buffered_read</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/io/wire.blood#L44" target="_blank" rel="noopener" title="tls.io.Wire.buffered_read on GitHub">pkg/tls/io/wire.blood ↗</a></div>

```blood sig
pub fn tls.io.Wire.buffered_read(w: Wire) -> u64
```

Number of unread bytes currently buffered in the receive buffer.

<div class="ref-item" id="tls-io-Wire-clear_read" data-of="tls.io.Wire"><a class="ref-name" href="#tls-io-Wire-clear_read">tls.io.Wire.clear_read</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/io/wire.blood#L59" target="_blank" rel="noopener" title="tls.io.Wire.clear_read on GitHub">pkg/tls/io/wire.blood ↗</a></div>

```blood sig
pub fn tls.io.Wire.clear_read(mut w: Wire)
```

Discards all buffered receive bytes.

<div class="ref-item" id="tls-io-Wire-close" data-of="tls.io.Wire"><a class="ref-name" href="#tls-io-Wire-close">tls.io.Wire.close</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/io/wire.blood#L167" target="_blank" rel="noopener" title="tls.io.Wire.close on GitHub">pkg/tls/io/wire.blood ↗</a></div>

```blood sig
pub fn tls.io.Wire.close(move w: Wire) needs { std.sys.Net }
```

<div class="ref-item" id="tls-io-Wire-drain" data-of="tls.io.Wire"><a class="ref-name" href="#tls-io-Wire-drain">tls.io.Wire.drain</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/io/wire.blood#L126" target="_blank" rel="noopener" title="tls.io.Wire.drain on GitHub">pkg/tls/io/wire.blood ↗</a></div>

```blood sig
pub fn tls.io.Wire.drain(mut w: Wire) -> Result<bool, tls.Error> needs { std.sys.Net }
```

Drains queued bytes, preserving the socket error. False means wait for writable readiness.

<div class="ref-item" id="tls-io-Wire-flush" data-of="tls.io.Wire"><a class="ref-name" href="#tls-io-Wire-flush">tls.io.Wire.flush</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/io/wire.blood#L130" target="_blank" rel="noopener" title="tls.io.Wire.flush on GitHub">pkg/tls/io/wire.blood ↗</a></div>

```blood sig
pub fn tls.io.Wire.flush(mut w: Wire) -> Flush needs { std.sys.Net }
```

<div class="ref-item" id="tls-io-Wire-half_close" data-of="tls.io.Wire"><a class="ref-name" href="#tls-io-Wire-half_close">tls.io.Wire.half_close</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/io/wire.blood#L79" target="_blank" rel="noopener" title="tls.io.Wire.half_close on GitHub">pkg/tls/io/wire.blood ↗</a></div>

```blood sig
pub fn tls.io.Wire.half_close(w: Wire) needs { std.sys.Net } fails { std.sys.IoError }
```

Performs a bare TCP write-side FIN without sending a TLS `close_notify` alert; calling it on a
TLS-wrapped socket yields truncation on the peer. Use `Stream.shutdown_write` for a clean TLS
close.

<div class="ref-item" id="tls-io-Wire-into_fd" data-of="tls.io.Wire"><a class="ref-name" href="#tls-io-Wire-into_fd">tls.io.Wire.into_fd</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/io/wire.blood#L160" target="_blank" rel="noopener" title="tls.io.Wire.into_fd on GitHub">pkg/tls/io/wire.blood ↗</a></div>

```blood sig
pub fn tls.io.Wire.into_fd(move w: Wire) -> std.os.Fd
```

Zeroizes buffered bytes and releases ownership of the underlying socket without closing it.

<div class="ref-item" id="tls-io-Wire-needs_recv" data-of="tls.io.Wire"><a class="ref-name" href="#tls-io-Wire-needs_recv">tls.io.Wire.needs_recv</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/io/wire.blood#L138" target="_blank" rel="noopener" title="tls.io.Wire.needs_recv on GitHub">pkg/tls/io/wire.blood ↗</a></div>

```blood sig
pub fn tls.io.Wire.needs_recv(w: Wire) -> bool
```

A complete record or an invalid header can already be handled by TLS.

<div class="ref-item" id="tls-io-Wire-new" data-of="tls.io.Wire"><a class="ref-name" href="#tls-io-Wire-new">tls.io.Wire.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/io/wire.blood#L27" target="_blank" rel="noopener" title="tls.io.Wire.new on GitHub">pkg/tls/io/wire.blood ↗</a></div>

```blood sig
pub fn tls.io.Wire.new(move fd: std.os.Fd) -> Wire
```

<div class="ref-item" id="tls-io-Wire-pending_write" data-of="tls.io.Wire"><a class="ref-name" href="#tls-io-Wire-pending_write">tls.io.Wire.pending_write</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/io/wire.blood#L38" target="_blank" rel="noopener" title="tls.io.Wire.pending_write on GitHub">pkg/tls/io/wire.blood ↗</a></div>

```blood sig
pub fn tls.io.Wire.pending_write(w: Wire) -> u64
```

Number of unsent bytes remaining in the transmit buffer.

<div class="ref-item" id="tls-io-Wire-queue_read" data-of="tls.io.Wire"><a class="ref-name" href="#tls-io-Wire-queue_read">tls.io.Wire.queue_read</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/io/wire.blood#L50" target="_blank" rel="noopener" title="tls.io.Wire.queue_read on GitHub">pkg/tls/io/wire.blood ↗</a></div>

```blood sig
pub fn tls.io.Wire.queue_read(mut w: Wire, bytes: [u8])
```

Appends `bytes` to the receive buffer ahead of parsing or handshake stepping.

<div class="ref-item" id="tls-io-Wire-queue_write" data-of="tls.io.Wire"><a class="ref-name" href="#tls-io-Wire-queue_write">tls.io.Wire.queue_write</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/io/wire.blood#L47" target="_blank" rel="noopener" title="tls.io.Wire.queue_write on GitHub">pkg/tls/io/wire.blood ↗</a></div>

```blood sig
pub fn tls.io.Wire.queue_write(mut w: Wire, bytes: [u8])
```

Appends `bytes` to the transmit buffer without disturbing an in-progress partial send.

<div class="ref-item" id="tls-io-Wire-readable" data-of="tls.io.Wire"><a class="ref-name" href="#tls-io-Wire-readable">tls.io.Wire.readable</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/io/wire.blood#L72" target="_blank" rel="noopener" title="tls.io.Wire.readable on GitHub">pkg/tls/io/wire.blood ↗</a></div>

```blood sig
pub fn tls.io.Wire.readable(w: Wire) -> u64 needs { std.sys.Net } fails { std.sys.IoError }
```

Reports bytes immediately readable from the underlying socket.

<div class="ref-item" id="tls-io-Wire-receive" data-of="tls.io.Wire"><a class="ref-name" href="#tls-io-Wire-receive">tls.io.Wire.receive</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/io/wire.blood#L149" target="_blank" rel="noopener" title="tls.io.Wire.receive on GitHub">pkg/tls/io/wire.blood ↗</a></div>

```blood sig
pub fn tls.io.Wire.receive(mut w: Wire) -> Flow needs { std.sys.Net }
```

Read ciphertext once. TLS decides whether TCP EOF follows a close_notify.

<div class="ref-item" id="tls-io-Wire-sent_bytes" data-of="tls.io.Wire"><a class="ref-name" href="#tls-io-Wire-sent_bytes">tls.io.Wire.sent_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/io/wire.blood#L41" target="_blank" rel="noopener" title="tls.io.Wire.sent_bytes on GitHub">pkg/tls/io/wire.blood ↗</a></div>

```blood sig
pub fn tls.io.Wire.sent_bytes(w: Wire) -> u64
```

Cumulative bytes written since the last full drain (may exceed `tx.len()` after compaction).

<div class="ref-item" id="tls-io-Wire-step_handshake" data-of="tls.io.Wire"><a class="ref-name" href="#tls-io-Wire-step_handshake">tls.io.Wire.step_handshake</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/io/wire.blood#L62" target="_blank" rel="noopener" title="tls.io.Wire.step_handshake on GitHub">pkg/tls/io/wire.blood ↗</a></div>

```blood sig
pub fn tls.io.Wire.step_handshake(mut w: Wire, conn: tls.Conn) -> tls.Step needs { tls.Tls } fails { tls.Error }
```

Steps a sans-I/O TLS handshake directly against this wire's receive and transmit buffers.

<div class="ref-item" id="tls-io-Wire-take_read" data-of="tls.io.Wire"><a class="ref-name" href="#tls-io-Wire-take_read">tls.io.Wire.take_read</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/io/wire.blood#L53" target="_blank" rel="noopener" title="tls.io.Wire.take_read on GitHub">pkg/tls/io/wire.blood ↗</a></div>

```blood sig
pub fn tls.io.Wire.take_read(mut w: Wire, mut dst: std.bytes.Bytes)
```

Appends all buffered receive bytes into `dst` and clears the receive buffer.

<div class="ref-item" id="tls-io-Wire-wants_write" data-of="tls.io.Wire"><a class="ref-name" href="#tls-io-Wire-wants_write">tls.io.Wire.wants_write</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/io/wire.blood#L35" target="_blank" rel="noopener" title="tls.io.Wire.wants_write on GitHub">pkg/tls/io/wire.blood ↗</a></div>

```blood sig
pub fn tls.io.Wire.wants_write(w: Wire) -> bool
```

True while the transmit buffer holds unsent bytes.

</div>

<div class="ref-item" id="tls-KeySchedule"><a class="ref-name" href="#tls-KeySchedule">tls.KeySchedule</a><a class="ref-of" href="#of-tls-KeySchedule">6 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/handshake.blood#L609" target="_blank" rel="noopener" title="tls.KeySchedule on GitHub">pkg/tls/handshake.blood ↗</a></div>

```blood sig
pub struct tls.KeySchedule
```

The key schedule of RFC 8446 §7.1 without a PSK: one secret, moving from Early to Handshake
to Master, in the first `hash.len()` bytes (`Sha256` or `Sha384`).

<div class="ref-members" id="of-tls-KeySchedule">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="tls-KeySchedule-derive" data-of="tls.KeySchedule"><a class="ref-name" href="#tls-KeySchedule-derive">tls.KeySchedule.derive</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/handshake.blood#L700" target="_blank" rel="noopener" title="tls.KeySchedule.derive on GitHub">pkg/tls/handshake.blood ↗</a></div>

```blood sig
pub fn tls.KeySchedule.derive(ks: KeySchedule, label: str, transcript_hash: [u8], mut out: [u8]) requires transcript_hash.len == ks.hash.len() && out.len == ks.hash.len()
```

Derive-Secret(current secret, `label`, Messages), `transcript_hash` being
Transcript-Hash(Messages): from the Handshake Secret, `c hs traffic` and `s hs traffic` over
ClientHello..ServerHello; from the Master Secret, `c ap traffic` and `s ap traffic` over
ClientHello..server Finished.

<div class="ref-item" id="tls-KeySchedule-early" data-of="tls.KeySchedule"><a class="ref-name" href="#tls-KeySchedule-early">tls.KeySchedule.early</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/handshake.blood#L640" target="_blank" rel="noopener" title="tls.KeySchedule.early on GitHub">pkg/tls/handshake.blood ↗</a></div>

```blood sig
pub fn tls.KeySchedule.early(hash: HashAlg) -> KeySchedule requires hash.len() <= 48
```

Early Secret = HKDF-Extract(salt 0, IKM `hash.len()` zero bytes): no PSK is ever offered.

<div class="ref-item" id="tls-KeySchedule-enter_handshake" data-of="tls.KeySchedule"><a class="ref-name" href="#tls-KeySchedule-enter_handshake">tls.KeySchedule.enter_handshake</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/handshake.blood#L682" target="_blank" rel="noopener" title="tls.KeySchedule.enter_handshake on GitHub">pkg/tls/handshake.blood ↗</a></div>

```blood sig
pub fn tls.KeySchedule.enter_handshake(mut ks: KeySchedule, move shared: Secret32)
```

Handshake Secret = HKDF-Extract(Derive-Secret(Early Secret, "derived", Transcript-Hash("")),
shared). The (EC)DHE secret is wiped here, the one place it is used.

<div class="ref-item" id="tls-KeySchedule-enter_master" data-of="tls.KeySchedule"><a class="ref-name" href="#tls-KeySchedule-enter_master">tls.KeySchedule.enter_master</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/handshake.blood#L690" target="_blank" rel="noopener" title="tls.KeySchedule.enter_master on GitHub">pkg/tls/handshake.blood ↗</a></div>

```blood sig
pub fn tls.KeySchedule.enter_master(mut ks: KeySchedule)
```

Master Secret = HKDF-Extract(Derive-Secret(Handshake Secret, "derived", Transcript-Hash("")),
`hash.len()` zero bytes).

<div class="ref-item" id="tls-KeySchedule-wipe" data-of="tls.KeySchedule"><a class="ref-name" href="#tls-KeySchedule-wipe">tls.KeySchedule.wipe</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/handshake.blood#L628" target="_blank" rel="noopener" title="tls.KeySchedule.wipe on GitHub">pkg/tls/handshake.blood ↗</a></div>

```blood sig
pub fn tls.KeySchedule.wipe(move ks: KeySchedule)
```

Wipes the schedule's secret in place before consuming its linear guard. Callers that
borrowed the local or hold an `owns_buf` wrapper should call `ks.zeroize()` on the slot
they hold before moving it here (see `Secret32.wipe`).

<div class="ref-item" id="tls-KeySchedule-zeroize" data-of="tls.KeySchedule"><a class="ref-name" href="#tls-KeySchedule-zeroize">tls.KeySchedule.zeroize</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/handshake.blood#L615" target="_blank" rel="noopener" title="tls.KeySchedule.zeroize on GitHub">pkg/tls/handshake.blood ↗</a></div>

```blood sig
pub fn tls.KeySchedule.zeroize(mut ks: KeySchedule)
```

Zeroes the schedule's secret in place. The schedule still holds its linear guard: end it with
`KeySchedule.wipe`.

</div>

<div class="ref-item" id="tls-KeyUsage"><a class="ref-name" href="#tls-KeyUsage">tls.KeyUsage</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/x509.blood#L12" target="_blank" rel="noopener" title="tls.KeyUsage on GitHub">pkg/tls/x509.blood ↗</a></div>

```blood sig
pub struct tls.KeyUsage { digital_signature: bool, key_cert_sign: bool }
```

keyUsage (RFC 5280 §4.2.1.3), the two bits a path reads.

<div class="ref-item" id="tls-PeerInfo"><a class="ref-name" href="#tls-PeerInfo">tls.PeerInfo</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/types.blood#L1012" target="_blank" rel="noopener" title="tls.PeerInfo on GitHub">pkg/tls/types.blood ↗</a></div>

```blood sig
pub struct tls.PeerInfo { suite: CipherSuite, group: Group, scheme: SigScheme, alpn: std.Option<str>, chain_len: u8, not_after: i64 }
```

What a finished handshake proved.

- `alpn: std.Option<str>`: The protocol the server chose among `ClientConfig.alpn`, when it chose one.
- `chain_len: u8`: Certificates in the validated path, leaf to the one an anchor signed.
- `not_after: i64`: The leaf's notAfter, in Unix seconds.

<div class="ref-item" id="tls-RuleBroken"><a class="ref-name" href="#tls-RuleBroken">tls.RuleBroken</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/types.blood#L524" target="_blank" rel="noopener" title="tls.RuleBroken on GitHub">pkg/tls/types.blood ↗</a></div>

```blood sig
pub struct tls.RuleBroken { rule: Rule }
```

The record layer met a broken rule.

<div class="ref-item" id="tls-Secret32"><a class="ref-name" href="#tls-Secret32">tls.Secret32</a><a class="ref-of" href="#of-tls-Secret32">4 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/types.blood#L1026" target="_blank" rel="noopener" title="tls.Secret32 on GitHub">pkg/tls/types.blood ↗</a></div>

```blood sig
pub linear struct tls.Secret32
```

32 secret bytes: an (EC)DHE shared secret on its way into the key schedule. Linear, so it is
wiped by the one thing that consumes it and cannot be copied, printed or packed on the way.

<div class="ref-members" id="of-tls-Secret32">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="tls-Secret32-expose" data-of="tls.Secret32"><a class="ref-name" href="#tls-Secret32-expose">tls.Secret32.expose</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/types.blood#L1035" target="_blank" rel="noopener" title="tls.Secret32.expose on GitHub">pkg/tls/types.blood ↗</a></div>

```blood sig
pub fn tls.Secret32.expose(s: Secret32) -> [u8; 32]
```

The bytes, for the primitive that must compute on them. The copy is the caller's to wipe.

<div class="ref-item" id="tls-Secret32-from_array" data-of="tls.Secret32"><a class="ref-name" href="#tls-Secret32-from_array">tls.Secret32.from_array</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/types.blood#L1032" target="_blank" rel="noopener" title="tls.Secret32.from_array on GitHub">pkg/tls/types.blood ↗</a></div>

```blood sig
pub fn tls.Secret32.from_array(bytes: [u8; 32]) -> Secret32
```

<div class="ref-item" id="tls-Secret32-wipe" data-of="tls.Secret32"><a class="ref-name" href="#tls-Secret32-wipe">tls.Secret32.wipe</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/types.blood#L1053" target="_blank" rel="noopener" title="tls.Secret32.wipe on GitHub">pkg/tls/types.blood ↗</a></div>

```blood sig
pub fn tls.Secret32.wipe(move s: Secret32)
```

Zeroes `s` in place before disarming the linear handle.

Compiler boundary: `CallStage.OwnedValue` (`compiler/llvm/llvm_calls.blood`) passes a
movable `ParamConvention.Move` aggregate directly without copying when
`can_move_owned_arg_direct` holds (`ParamAbi.AggregateByMovePtr` with unique operand
identity, backed by its own `ScratchAlloca` or an unguarded, non-borrowed, non-`needs_zero`,
interior-mut-free, disjoint `BorrowedPtr` slot), and still stages a copy of `owns_buf`
arguments otherwise; cross-unit non-leaf borrows (`decoded_nocapture`) force a copy on a
later move, and matching an enum by move copies the payload. When holding a local secret
after a borrow (or inside an `owns_buf` / enum wrapper), zeroize in place before moving to
consume the handle.

<div class="ref-item" id="tls-Secret32-zeroize" data-of="tls.Secret32"><a class="ref-name" href="#tls-Secret32-zeroize">tls.Secret32.zeroize</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/types.blood#L1038" target="_blank" rel="noopener" title="tls.Secret32.zeroize on GitHub">pkg/tls/types.blood ↗</a></div>

```blood sig
pub fn tls.Secret32.zeroize(mut s: Secret32)
```

Zeroes the 32-byte secret array in place.

</div>

<div class="ref-item" id="tls-Secret48"><a class="ref-name" href="#tls-Secret48">tls.Secret48</a><a class="ref-of" href="#of-tls-Secret48">4 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/types.blood#L1060" target="_blank" rel="noopener" title="tls.Secret48 on GitHub">pkg/tls/types.blood ↗</a></div>

```blood sig
pub linear struct tls.Secret48
```

48 secret bytes: a P-384 ECDH shared secret. Linear, so it is wiped by the one thing that
consumes it and cannot be copied, printed or packed on the way.

<div class="ref-members" id="of-tls-Secret48">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="tls-Secret48-expose" data-of="tls.Secret48"><a class="ref-name" href="#tls-Secret48-expose">tls.Secret48.expose</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/types.blood#L1069" target="_blank" rel="noopener" title="tls.Secret48.expose on GitHub">pkg/tls/types.blood ↗</a></div>

```blood sig
pub fn tls.Secret48.expose(s: Secret48) -> [u8; 48]
```

The bytes, for the primitive that must compute on them. The copy is the caller's to wipe.

<div class="ref-item" id="tls-Secret48-from_array" data-of="tls.Secret48"><a class="ref-name" href="#tls-Secret48-from_array">tls.Secret48.from_array</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/types.blood#L1066" target="_blank" rel="noopener" title="tls.Secret48.from_array on GitHub">pkg/tls/types.blood ↗</a></div>

```blood sig
pub fn tls.Secret48.from_array(bytes: [u8; 48]) -> Secret48
```

<div class="ref-item" id="tls-Secret48-wipe" data-of="tls.Secret48"><a class="ref-name" href="#tls-Secret48-wipe">tls.Secret48.wipe</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/types.blood#L1078" target="_blank" rel="noopener" title="tls.Secret48.wipe on GitHub">pkg/tls/types.blood ↗</a></div>

```blood sig
pub fn tls.Secret48.wipe(move s: Secret48)
```

Zeroes `s` in place before disarming the linear handle (see `Secret32.wipe` for the compiler
boundary on zeroizing in place before moving after a borrow).

<div class="ref-item" id="tls-Secret48-zeroize" data-of="tls.Secret48"><a class="ref-name" href="#tls-Secret48-zeroize">tls.Secret48.zeroize</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/types.blood#L1072" target="_blank" rel="noopener" title="tls.Secret48.zeroize on GitHub">pkg/tls/types.blood ↗</a></div>

```blood sig
pub fn tls.Secret48.zeroize(mut s: Secret48)
```

Zeroes the 48-byte secret array in place.

</div>

<div class="ref-item" id="tls-Server"><a class="ref-name" href="#tls-Server">tls.Server</a><a class="ref-of" href="#of-tls-Server">4 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/service.blood#L76" target="_blank" rel="noopener" title="tls.Server on GitHub">pkg/tls/service.blood ↗</a></div>

```blood sig
pub linear struct tls.Server
```

Linear opaque handle to a validated, listener-owned TLS server configuration managed by a `Tls`
layer (for example a shared key/certificate config or a native `SSL_CTX`).

Providers hold a `Conn.Issuer` and create, inspect, and consume handles via `Server.mint`,
`Server.parts`, and `Server.into_parts`. Callers release every `Server` once via
`Tls.close_server`; already-accepted `Conn` handles stay valid independently until closed.

<div class="ref-members" id="of-tls-Server">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="tls-Server-abandon" data-of="tls.Server"><a class="ref-name" href="#tls-Server-abandon">tls.Server.abandon</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/service.blood#L108" target="_blank" rel="noopener" title="tls.Server.abandon on GitHub">pkg/tls/service.blood ↗</a></div>

```blood sig
pub fn tls.Server.abandon(move s: Server)
```

Discards `s` without contacting its provider.

Provider and orphan escape hatch only: this does not close or wipe a live slot. Any still-live
owning provider keeps the slot until its `provide` scope exits and wipes it.

<div class="ref-item" id="tls-Server-into_parts" data-of="tls.Server"><a class="ref-name" href="#tls-Server-into_parts">tls.Server.into_parts</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/service.blood#L95" target="_blank" rel="noopener" title="tls.Server.into_parts on GitHub">pkg/tls/service.blood ↗</a></div>

```blood sig
pub fn tls.Server.into_parts(move s: Server, issuer: Conn.Issuer) -> Result<(u32, u32), Server>
```

Consumes `s` and returns `Ok((slot, gen))` when `s` was minted by `issuer`, or `Err(s)`
unchanged on mismatch so callers do not silently drop a live handle and wrapping `Tls` layers
can forward it to an inner provider.

<div class="ref-item" id="tls-Server-mint" data-of="tls.Server"><a class="ref-name" href="#tls-Server-mint">tls.Server.mint</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/service.blood#L83" target="_blank" rel="noopener" title="tls.Server.mint on GitHub">pkg/tls/service.blood ↗</a></div>

```blood sig
pub fn tls.Server.mint(issuer: Conn.Issuer, slot: u32, gen: u32) -> Server
```

Constructs a linear `Server` stamped with `issuer` and `(slot, gen)`.

<div class="ref-item" id="tls-Server-parts" data-of="tls.Server"><a class="ref-name" href="#tls-Server-parts">tls.Server.parts</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/service.blood#L88" target="_blank" rel="noopener" title="tls.Server.parts on GitHub">pkg/tls/service.blood ↗</a></div>

```blood sig
pub fn tls.Server.parts(s: Server, issuer: Conn.Issuer) -> Option<(u32, u32)>
```

Borrows `s` and returns `Some((slot, gen))` only when `s` was minted by `issuer`.

</div>

<div class="ref-item" id="tls-ServerConfig"><a class="ref-name" href="#tls-ServerConfig">tls.ServerConfig</a><a class="ref-of" href="#of-tls-ServerConfig">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/types.blood#L821" target="_blank" rel="noopener" title="tls.ServerConfig on GitHub">pkg/tls/types.blood ↗</a></div>

```blood sig
pub struct tls.ServerConfig { identities: std.Vec<ServerIdentity>, fallback: std.Option<u64>, alpn: std.Vec<str>, suites: std.Vec<CipherSuite>, groups: std.Vec<Group> }
```

- `fallback: std.Option<u64>`: Identity served when SNI is absent; for an unmatched name, absence is unrecognized_name.
- `alpn: std.Vec<str>`: ALPN protocols in server-preference order; empty sends no extension.
- `suites: std.Vec<CipherSuite>`: Empty means SUITES in server-preference order; a non-empty list restricts negotiation.
- `groups: std.Vec<Group>`: Empty means GROUPS in server-preference order; one non-default group can require HRR.

<div class="ref-members" id="of-tls-ServerConfig">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="tls-ServerConfig-validate" data-of="tls.ServerConfig"><a class="ref-name" href="#tls-ServerConfig-validate">tls.ServerConfig.validate</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/handshake/server.blood#L42" target="_blank" rel="noopener" title="tls.ServerConfig.validate on GitHub">pkg/tls/handshake/server.blood ↗</a></div>

```blood sig
pub fn tls.ServerConfig.validate(config: ServerConfig) fails { ServerConfigError }
```

Validates every identity chain, key match, DNS pattern, fallback index, and ALPN name without
consuming `config`.

<div class="ref-item" id="tls-ServerConfig-wipe" data-of="tls.ServerConfig"><a class="ref-name" href="#tls-ServerConfig-wipe">tls.ServerConfig.wipe</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/types.blood#L853" target="_blank" rel="noopener" title="tls.ServerConfig.wipe on GitHub">pkg/tls/types.blood ↗</a></div>

```blood sig
pub fn tls.ServerConfig.wipe(move cfg: ServerConfig)
```

Wipes and consumes every identity's linear private key in `cfg`.

</div>

<div class="ref-item" id="tls-ServerHandshake"><a class="ref-name" href="#tls-ServerHandshake">tls.ServerHandshake</a><a class="ref-of" href="#of-tls-ServerHandshake">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/types.blood#L907" target="_blank" rel="noopener" title="tls.ServerHandshake on GitHub">pkg/tls/types.blood ↗</a></div>

```blood sig
pub linear struct tls.ServerHandshake
```

A server handshake in progress (RFC 8446 §A.2).

<div class="ref-members" id="of-tls-ServerHandshake">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="tls-ServerHandshake-abort" data-of="tls.ServerHandshake"><a class="ref-name" href="#tls-ServerHandshake-abort">tls.ServerHandshake.abort</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/handshake/server.blood#L101" target="_blank" rel="noopener" title="tls.ServerHandshake.abort on GitHub">pkg/tls/handshake/server.blood ↗</a></div>

```blood sig
pub fn tls.ServerHandshake.abort(move hs: ServerHandshake) -> Phase
```

Ends an incomplete server handshake and reports what it awaited for Error.Truncated.
Every state is wiped in this call's own slot before its linear guards are disarmed: the
ClientHello wait's seed and inbox, and the Finished wait's secrets, read record key, transcript
and inbox. End a server handshake that will not finish with this call; the in-place wipes it
uses are private to the package (see `Secret32.wipe`).

<div class="ref-item" id="tls-ServerHandshake-step" data-of="tls.ServerHandshake"><a class="ref-name" href="#tls-ServerHandshake-step">tls.ServerHandshake.step</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/handshake/server.blood#L550" target="_blank" rel="noopener" title="tls.ServerHandshake.step on GitHub">pkg/tls/handshake/server.blood ↗</a></div>

```blood sig
pub fn tls.ServerHandshake.step(move hs: ServerHandshake, mut rx: std.bytes.Bytes, mut tx: std.bytes.Bytes) -> ServerProgress fails { Error }
```

Advances a server as far as the bytes in rx permit. A failed step consumes the handshake and
appends its alert, plaintext before ServerHello and under the application write key afterwards.

</div>

<div class="ref-item" id="tls-ServerIdentity"><a class="ref-name" href="#tls-ServerIdentity">tls.ServerIdentity</a><a class="ref-of" href="#of-tls-ServerIdentity">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/types.blood#L814" target="_blank" rel="noopener" title="tls.ServerIdentity on GitHub">pkg/tls/types.blood ↗</a></div>

```blood sig
pub struct tls.ServerIdentity { chain: std.Vec<std.Vec<u8>>, key: ServerKey, names: std.Vec<str> }
```

- `names: std.Vec<str>`: DNS names and leading-*. wildcards covered by this identity, used before fallback.

<div class="ref-members" id="of-tls-ServerIdentity">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="tls-ServerIdentity-from_pem" data-of="tls.ServerIdentity"><a class="ref-name" href="#tls-ServerIdentity-from_pem">tls.ServerIdentity.from_pem</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/server_config.blood#L446" target="_blank" rel="noopener" title="tls.ServerIdentity.from_pem on GitHub">pkg/tls/server_config.blood ↗</a></div>

```blood sig
pub fn tls.ServerIdentity.from_pem(chain_pem: [u8], key_pem: [u8], move names: Vec<str>) -> ServerIdentity fails { ServerConfigError }
```

<div class="ref-item" id="tls-ServerIdentity-wipe" data-of="tls.ServerIdentity"><a class="ref-name" href="#tls-ServerIdentity-wipe">tls.ServerIdentity.wipe</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/types.blood#L847" target="_blank" rel="noopener" title="tls.ServerIdentity.wipe on GitHub">pkg/tls/types.blood ↗</a></div>

```blood sig
pub fn tls.ServerIdentity.wipe(move id: ServerIdentity)
```

Wipes and consumes this identity's linear private key.

</div>

<div class="ref-item" id="tls-ServerKey"><a class="ref-name" href="#tls-ServerKey">tls.ServerKey</a><a class="ref-of" href="#of-tls-ServerKey">17 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/types.blood#L574" target="_blank" rel="noopener" title="tls.ServerKey on GitHub">pkg/tls/types.blood ↗</a></div>

```blood sig
pub struct tls.ServerKey
```

<div class="ref-members" id="of-tls-ServerKey">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="tls-ServerKey-duplicate" data-of="tls.ServerKey"><a class="ref-name" href="#tls-ServerKey-duplicate">tls.ServerKey.duplicate</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/types.blood#L632" target="_blank" rel="noopener" title="tls.ServerKey.duplicate on GitHub">pkg/tls/types.blood ↗</a></div>

```blood sig
pub fn tls.ServerKey.duplicate(k: ServerKey) -> ServerKey
```

<div class="ref-item" id="tls-ServerKey-ed25519" data-of="tls.ServerKey"><a class="ref-name" href="#tls-ServerKey-ed25519">tls.ServerKey.ed25519</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/types.blood#L580" target="_blank" rel="noopener" title="tls.ServerKey.ed25519 on GitHub">pkg/tls/types.blood ↗</a></div>

```blood sig
pub fn tls.ServerKey.ed25519(seed: [u8; 32]) -> ServerKey
```

<div class="ref-item" id="tls-ServerKey-expose_secret" data-of="tls.ServerKey"><a class="ref-name" href="#tls-ServerKey-expose_secret">tls.ServerKey.expose_secret</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/types.blood#L630" target="_blank" rel="noopener" title="tls.ServerKey.expose_secret on GitHub">pkg/tls/types.blood ↗</a></div>

```blood sig
pub fn tls.ServerKey.expose_secret(k: ServerKey) -> [u8]
```

Borrows `k`'s raw private-key bytes for native `Tls` backends without copying:
- `Ed25519`: 32-byte seed.
- `P256`: 32-byte big-endian scalar.
- `P384`: 48-byte big-endian scalar.
- `Rsa`: 2-byte big-endian modulus length `k`, `n` (`k` B), `e` (8 B), and
  `d`, `p`, `q`, `dp`, `dq`, `q_inv` (`k` B each), followed by internal cache bytes.

Callers must not retain, log, or copy the returned slice into unwiped storage.

<div class="ref-item" id="tls-ServerKey-from_pem" data-of="tls.ServerKey"><a class="ref-name" href="#tls-ServerKey-from_pem">tls.ServerKey.from_pem</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/server_config.blood#L386" target="_blank" rel="noopener" title="tls.ServerKey.from_pem on GitHub">pkg/tls/server_config.blood ↗</a></div>

```blood sig
pub fn tls.ServerKey.from_pem(pem: [u8]) -> ServerKey fails { ServerConfigError }
```

<div class="ref-item" id="tls-ServerKey-into_p256_secret" data-of="tls.ServerKey"><a class="ref-name" href="#tls-ServerKey-into_p256_secret">tls.ServerKey.into_p256_secret</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/types.blood#L656" target="_blank" rel="noopener" title="tls.ServerKey.into_p256_secret on GitHub">pkg/tls/types.blood ↗</a></div>

```blood sig
pub fn tls.ServerKey.into_p256_secret(move k: ServerKey) -> Secret32 fails { ServerConfigError }
```

Consumes a P-256 `ServerKey`, returning its validated 32-byte scalar inside a linear
`Secret32` and wiping `k`'s backing buffer on every path (including failure).

<div class="ref-item" id="tls-ServerKey-kind" data-of="tls.ServerKey"><a class="ref-name" href="#tls-ServerKey-kind">tls.ServerKey.kind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/types.blood#L620" target="_blank" rel="noopener" title="tls.ServerKey.kind on GitHub">pkg/tls/types.blood ↗</a></div>

```blood sig
pub fn tls.ServerKey.kind(k: ServerKey) -> ServerKeyKind
```

<div class="ref-item" id="tls-ServerKey-matches" data-of="tls.ServerKey"><a class="ref-name" href="#tls-ServerKey-matches">tls.ServerKey.matches</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/types.blood#L678" target="_blank" rel="noopener" title="tls.ServerKey.matches on GitHub">pkg/tls/types.blood ↗</a></div>

```blood sig
pub fn tls.ServerKey.matches(k: ServerKey, key: PublicKey, key_src: [u8]) -> bool
```

<div class="ref-item" id="tls-ServerKey-p256" data-of="tls.ServerKey"><a class="ref-name" href="#tls-ServerKey-p256">tls.ServerKey.p256</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/types.blood#L582" target="_blank" rel="noopener" title="tls.ServerKey.p256 on GitHub">pkg/tls/types.blood ↗</a></div>

```blood sig
pub fn tls.ServerKey.p256(scalar: [u8; 32]) -> ServerKey fails { ServerConfigError }
```

<div class="ref-item" id="tls-ServerKey-p384" data-of="tls.ServerKey"><a class="ref-name" href="#tls-ServerKey-p384">tls.ServerKey.p384</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/types.blood#L587" target="_blank" rel="noopener" title="tls.ServerKey.p384 on GitHub">pkg/tls/types.blood ↗</a></div>

```blood sig
pub fn tls.ServerKey.p384(scalar: [u8; 48]) -> ServerKey fails { ServerConfigError }
```

<div class="ref-item" id="tls-ServerKey-rsa" data-of="tls.ServerKey"><a class="ref-name" href="#tls-ServerKey-rsa">tls.ServerKey.rsa</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/types.blood#L599" target="_blank" rel="noopener" title="tls.ServerKey.rsa on GitHub">pkg/tls/types.blood ↗</a></div>

```blood sig
pub fn tls.ServerKey.rsa(n: [u8], e: [u8], d: [u8], p: [u8], q: [u8], dp: [u8], dq: [u8], q_inv: [u8]) -> ServerKey fails { ServerConfigError }
```

Builds an RSA private key from its two-prime CRT components after validating every size and
congruence. The components live concatenated in `secret`, which `wipe` zeroes in one pass.

<div class="ref-item" id="tls-ServerKey-rsa_pss_sign" data-of="tls.ServerKey"><a class="ref-name" href="#tls-ServerKey-rsa_pss_sign">tls.ServerKey.rsa_pss_sign</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/rsa_sign.blood#L1055" target="_blank" rel="noopener" title="tls.ServerKey.rsa_pss_sign on GitHub">pkg/tls/rsa_sign.blood ↗</a></div>

```blood sig
pub fn tls.ServerKey.rsa_pss_sign(k: ServerKey, hash: HashAlg, digest: [u8], salt: [u8]) -> Vec<u8> fails { BadSignature } requires digest.len == hash.len() && salt.len == hash.len()
```

<div class="ref-item" id="tls-ServerKey-scheme" data-of="tls.ServerKey"><a class="ref-name" href="#tls-ServerKey-scheme">tls.ServerKey.scheme</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/types.blood#L669" target="_blank" rel="noopener" title="tls.ServerKey.scheme on GitHub">pkg/tls/types.blood ↗</a></div>

```blood sig
pub fn tls.ServerKey.scheme(k: ServerKey) -> SigScheme
```

<div class="ref-item" id="tls-ServerKey-sign" data-of="tls.ServerKey"><a class="ref-name" href="#tls-ServerKey-sign">tls.ServerKey.sign</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/types.blood#L726" target="_blank" rel="noopener" title="tls.ServerKey.sign on GitHub">pkg/tls/types.blood ↗</a></div>

```blood sig
pub fn tls.ServerKey.sign(k: ServerKey, msg: [u8]) -> Vec<u8> fails { BadSignature }
```

Signs `msg` using `k`'s default scheme. Ed25519 and ECDSA are deterministic (RFC 8032 /
RFC 6979); for RSA, derives a deterministic key-bound 32-byte salt PRK from `k`'s private
key material via HKDF-Extract rather than using an all-zero seed. Callers with fresh
cryptographic randomness should prefer `ServerKey.sign_seeded`.

<div class="ref-item" id="tls-ServerKey-sign_scheme" data-of="tls.ServerKey"><a class="ref-name" href="#tls-ServerKey-sign_scheme">tls.ServerKey.sign_scheme</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/types.blood#L811" target="_blank" rel="noopener" title="tls.ServerKey.sign_scheme on GitHub">pkg/tls/types.blood ↗</a></div>

```blood sig
pub fn tls.ServerKey.sign_scheme(k: ServerKey, scheme: SigScheme, msg: [u8], seed: [u8; 32]) -> Vec<u8> fails { BadSignature }
```

<div class="ref-item" id="tls-ServerKey-sign_seeded" data-of="tls.ServerKey"><a class="ref-name" href="#tls-ServerKey-sign_seeded">tls.ServerKey.sign_seeded</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/types.blood#L735" target="_blank" rel="noopener" title="tls.ServerKey.sign_seeded on GitHub">pkg/tls/types.blood ↗</a></div>

```blood sig
pub fn tls.ServerKey.sign_seeded(k: ServerKey, msg: [u8], seed: [u8; 32]) -> Vec<u8> fails { BadSignature }
```

<div class="ref-item" id="tls-ServerKey-wipe" data-of="tls.ServerKey"><a class="ref-name" href="#tls-ServerKey-wipe">tls.ServerKey.wipe</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/types.blood#L649" target="_blank" rel="noopener" title="tls.ServerKey.wipe on GitHub">pkg/tls/types.blood ↗</a></div>

```blood sig
pub fn tls.ServerKey.wipe(move k: ServerKey)
```

Zeroes `k`'s private key buffer in place before consuming its linear `WipeGuard`.

<div class="ref-item" id="tls-ServerKey-zeroize" data-of="tls.ServerKey"><a class="ref-name" href="#tls-ServerKey-zeroize">tls.ServerKey.zeroize</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/types.blood#L635" target="_blank" rel="noopener" title="tls.ServerKey.zeroize on GitHub">pkg/tls/types.blood ↗</a></div>

```blood sig
pub fn tls.ServerKey.zeroize(mut k: ServerKey)
```

Zeroes `k`'s private key buffer in place while keeping its linear `WipeGuard` armed.

</div>

<div class="ref-item" id="tls-ServerPeer"><a class="ref-name" href="#tls-ServerPeer">tls.ServerPeer</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/types.blood#L960" target="_blank" rel="noopener" title="tls.ServerPeer on GitHub">pkg/tls/types.blood ↗</a></div>

```blood sig
pub struct tls.ServerPeer { suite: CipherSuite, group: Group, alpn: std.Option<str> }
```

What an accepted ClientHello established. Servers validate no client certificate here.

<div class="ref-item" id="tls-Session"><a class="ref-name" href="#tls-Session">tls.Session</a><a class="ref-of" href="#of-tls-Session">11 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/types.blood#L1090" target="_blank" rel="noopener" title="tls.Session on GitHub">pkg/tls/types.blood ↗</a></div>

```blood sig
pub struct tls.Session
```

An established connection: `seal` and `open` exist only on this, which only a finished
handshake makes. The linear guard sits beside plain state, so `seal` and `open` change the
state in place with no heap allocation.

<div class="ref-members" id="of-tls-Session">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="tls-Session-abort" data-of="tls.Session"><a class="ref-name" href="#tls-Session-abort">tls.Session.abort</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/handshake/client.blood#L797" target="_blank" rel="noopener" title="tls.Session.abort on GitHub">pkg/tls/handshake/client.blood ↗</a></div>

```blood sig
pub fn tls.Session.abort(move s: Session)
```

Ends the session with nothing sent: for a transport that is already gone. Wipes both traffic
secrets, both keys and IVs and the post-handshake inbox in the incoming `s.state` slot via
`hs_kill` before disarming the linear guard and both directions; callers that already hold
`mut s` should wipe in place via `mark_failed(mut s)` before moving (see `Secret32.wipe`).

<div class="ref-item" id="tls-Session-close_notify" data-of="tls.Session"><a class="ref-name" href="#tls-Session-close_notify">tls.Session.close_notify</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/handshake/client.blood#L777" target="_blank" rel="noopener" title="tls.Session.close_notify on GitHub">pkg/tls/handshake/client.blood ↗</a></div>

```blood sig
pub fn tls.Session.close_notify(move s: Session, mut tx: std.bytes.Bytes)
```

Ends the session cleanly: appends a `close_notify` alert (§6.1) to `tx`, one protected
record holding level 1 (warning) and description 0, so the peer can tell an end from a cut.
A session that failed appends nothing: its fatal alert was its last record. Runs `hs_kill`
once on the incoming `s.state` slot and disarms both directions without wiping again;
callers that already hold `mut s` should wipe in place via `close_notify_in_place(mut s, mut tx)`
or `mark_failed(mut s)` before moving (see `Secret32.wipe`).

<div class="ref-item" id="tls-Session-close_notify_in_place" data-of="tls.Session"><a class="ref-name" href="#tls-Session-close_notify_in_place">tls.Session.close_notify_in_place</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/handshake/client.blood#L788" target="_blank" rel="noopener" title="tls.Session.close_notify_in_place on GitHub">pkg/tls/handshake/client.blood ↗</a></div>

```blood sig
pub fn tls.Session.close_notify_in_place(mut s: Session, mut tx: std.bytes.Bytes)
```

Appends a `close_notify` alert (§6.1) to `tx` when the session is still alive, then retires
both directions' keys, IVs, traffic secrets and inbox in place without consuming `s`.
Callers wrapping `Session` in an `owns_buf` struct should call this before `abort` so the
real caller-frame slot is wiped even when `move` stages a copy (see `Secret32.wipe`).

<div class="ref-item" id="tls-Session-is_alive" data-of="tls.Session"><a class="ref-name" href="#tls-Session-is_alive">tls.Session.is_alive</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/handshake/client.blood#L571" target="_blank" rel="noopener" title="tls.Session.is_alive on GitHub">pkg/tls/handshake/client.blood ↗</a></div>

```blood sig
pub fn tls.Session.is_alive(s: Session) -> bool
```

False after the first fatal error retired the traffic keys.

<div class="ref-item" id="tls-Session-mark_failed" data-of="tls.Session"><a class="ref-name" href="#tls-Session-mark_failed">tls.Session.mark_failed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/handshake/client.blood#L585" target="_blank" rel="noopener" title="tls.Session.mark_failed on GitHub">pkg/tls/handshake/client.blood ↗</a></div>

```blood sig
pub fn tls.Session.mark_failed(mut s: Session)
```

Ends a session the transport failed under, in place: for a peer that vanished mid-stream, so
a stream cannot stay alive and writable behind a cut (`Truncated`). Both directions' keys,
IVs and traffic secrets are overwritten and both sequence numbers are exhausted, so every
later `seal` and `open` fails `SeqOverflow` and `close_notify` appends nothing (§6.2).
Idempotent, and it keeps the linear guard, so `Session.abort` still ends the session.

<div class="ref-item" id="tls-Session-open" data-of="tls.Session"><a class="ref-name" href="#tls-Session-open">tls.Session.open</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/handshake/client.blood#L743" target="_blank" rel="noopener" title="tls.Session.open on GitHub">pkg/tls/handshake/client.blood ↗</a></div>

```blood sig
pub fn tls.Session.open(mut s: Session, mut rx: std.bytes.Bytes, mut plain: std.bytes.Bytes, mut tx: std.bytes.Bytes) -> Opened fails { Error }
```

Takes at most one record from the front of `rx`, the caller's receive buffer, and says what
it was. Application data is appended to `plain`; anything the client must send in answer is
appended to `tx`, which the caller writes out after each call. A partial record is left in
`rx` and the answer is `NeedMore`. Callers normally drain prefixes of `tx` between session
calls: a partial prefix drain (`0 < tx.len() <= saved.len`) tightens the queued-KeyUpdate
bound and keeps coalescing while the trailing 16-byte AEAD tag matches. Each call verifies that
tag (or the remaining `tx.len()` suffix when fewer than 16 bytes remain), so a replaced `tx`
buffer clears the marker, as do an empty `tx` (`tx.len() == 0`) and growth (`tx.len() >
saved.len`), letting the next `update_requested` queue a fresh answer.

Post-handshake messages (§4.6) are reassembled across records, and no other record may come
between the parts of one (`UnexpectedMessage`, §5.1). NewSessionTicket is dropped once it
parses (`Decode`) with no extension type twice (`IllegalParameter`, §4.2): nothing is resumed. KeyUpdate (§4.6.3) must end its record
(`KeyBoundary`) and carry 0 or 1 (`IllegalParameter`): the read secret and key move on, and
for update_requested the client's own KeyUpdate with update_not_requested is appended to
`tx` under the old write key before its write secret and key move on too, unless this session
already has one queued there as the exact tail of `tx`: one answer covers every request that
arrives before it reaches the transport (§4.6.3), which keeps a backpressured `tx` bounded.
Any other message is `Renegotiation`, judged from its first byte.

An alert record holds two bytes (`Decode`) and its level is warning (1) or fatal (2)
(`IllegalParameter`): `close_notify` answers `PeerClosed`, after which every call answers
`PeerClosed` and reads nothing; `user_canceled` at warning level is `Handled`; any other,
a fatal `user_canceled` included (§6.2), is `Error.Alert`. A change_cipher_spec is
`BadChangeCipherSpec` (§5).
A record that delivers no application data (every `Handled`, and a `Data` of no bytes) is
idle: the record after `HS_MAX_IDLE` idle ones in a row, with no application data sealed by
`seal` or `seal_pair` between them, is `UnexpectedMessage` unless it delivers some. When a
non-closing record that does not itself rotate the read key brings it to
`HS_READ_UPDATE_AFTER` (2^23 + 2^20, §5.5), `open` appends `KeyUpdate(update_requested)` to
`tx` once per read key epoch; reaching `RECORD_READ_LIMIT` (2^24) fails `SeqOverflow`
(`internal_error`) before decrypting another record.

Every failure is `at: Phase.Connected`, and when it has an alert that alert is the last
record in `tx`: level 2 (fatal) and `Alert.code()`, as the next record under the write key.
A session that failed is dead: `abort` it. Its keys and traffic secrets are overwritten and
neither direction has a sequence number left (§5.3), so every later call fails
`SeqOverflow`, reading and sending nothing. `mark_failed` ends a session the transport did the same
way, for a peer that vanished without `close_notify`.

<div class="ref-item" id="tls-Session-peer_closed" data-of="tls.Session"><a class="ref-name" href="#tls-Session-peer_closed">tls.Session.peer_closed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/handshake/client.blood#L576" target="_blank" rel="noopener" title="tls.Session.peer_closed on GitHub">pkg/tls/handshake/client.blood ↗</a></div>

```blood sig
pub fn tls.Session.peer_closed(s: Session) -> bool
```

True once the peer's `close_notify` alert has been consumed by `Session.open`.

<div class="ref-item" id="tls-Session-seal" data-of="tls.Session"><a class="ref-name" href="#tls-Session-seal">tls.Session.seal</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/handshake/client.blood#L662" target="_blank" rel="noopener" title="tls.Session.seal on GitHub">pkg/tls/handshake/client.blood ↗</a></div>

```blood sig
pub fn tls.Session.seal(mut s: Session, plain: [u8], mut tx: std.bytes.Bytes) -> Result<(), Error> requires tx.cap() - tx.len() >= sealed_len(plain.len)
```

Appends `plain` as application_data records (§5.1), a new record every `RECORD_MAX_PLAIN`
bytes; an empty `plain` appends nothing. When the write key is spent (`HalfConn.is_spent`), a KeyUpdate with
update_not_requested goes out first under the old key, and the write secret and key move on
(§4.6.3, §7.2). Allocates nothing: `tx` must already have room, and the trap for a caller
that forgets is `heap_budget_exceeded`. A failed session seals nothing and returns the same
typed error as `open`: its keys no longer exist. Application data appended here clears the
queued-KeyUpdate note: an answer behind it is no longer the tail a peer's next request would
extend, so the next request queues a fresh answer instead of going unanswered.

<div class="ref-item" id="tls-Session-seal_empty" data-of="tls.Session"><a class="ref-name" href="#tls-Session-seal_empty">tls.Session.seal_empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/handshake/client.blood#L691" target="_blank" rel="noopener" title="tls.Session.seal_empty on GitHub">pkg/tls/handshake/client.blood ↗</a></div>

```blood sig
pub fn tls.Session.seal_empty(mut s: Session, mut tx: std.bytes.Bytes) -> Result<(), Error>
```

Appends one legal empty application-data record, or the same dead-session error as `seal`.
Like `seal`, the empty record behind a queued KeyUpdate ends its standing answer. Unlike
`seal`, it does not start the idle count again: it carries no application data.

<div class="ref-item" id="tls-Session-seal_pair" data-of="tls.Session"><a class="ref-name" href="#tls-Session-seal_pair">tls.Session.seal_pair</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/handshake/client.blood#L671" target="_blank" rel="noopener" title="tls.Session.seal_pair on GitHub">pkg/tls/handshake/client.blood ↗</a></div>

```blood sig
pub fn tls.Session.seal_pair(mut s: Session, head: [u8], body: [u8], mut tx: std.bytes.Bytes) -> Result<(), Error> requires tx.cap() - tx.len() >= sealed_len(head.len + body.len)
```

Coalesces `head` and `body` across `RECORD_MAX_PLAIN` application_data records without
allocating or copying plaintext into intermediate buffers, hoisting AES bit-plane and GHASH
expansion once across all records of the call.

<div class="ref-item" id="tls-Session-update_keys" data-of="tls.Session"><a class="ref-name" href="#tls-Session-update_keys">tls.Session.update_keys</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/handshake/client.blood#L466" target="_blank" rel="noopener" title="tls.Session.update_keys on GitHub">pkg/tls/handshake/client.blood ↗</a></div>

```blood sig
pub fn tls.Session.update_keys(mut s: Session, request: UpdateRequest, mut tx: std.bytes.Bytes) -> Result<(), Error>
```

Explicit rotation for either role. This appends one record. A requested reciprocal update
is asynchronous: `open` changes the read key only when the peer's update authenticates.

</div>

<div class="ref-item" id="tls-Sha2"><a class="ref-name" href="#tls-Sha2">tls.Sha2</a><a class="ref-of" href="#of-tls-Sha2">9 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/sha2.blood#L18" target="_blank" rel="noopener" title="tls.Sha2 on GitHub">pkg/tls/sha2.blood ↗</a></div>

```blood sig
pub struct tls.Sha2
```

A running digest holding each SHA-2 state directly as a struct field (never inside a
`@derive(Copy)` enum), so `update`, `zeroize`, and `finish_into_wipe` mutate and wipe the caller's
storage directly in place via `Inout` with zero temporary copies. `finish_into` reads the
digest of what was absorbed so far and leaves the state usable (RFC 8446 §4.4.1). External
callers wipe with `wipe(move h)`; internal `pkg/tls/` callers and harnesses that need
in-place wiping call `zeroize(mut h)` or `finish_into_wipe(mut h, mut out)` before
`tls.internal.disarm_sha2(move h)`.

<div class="ref-members" id="of-tls-Sha2">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="tls-Sha2-alg" data-of="tls.Sha2"><a class="ref-name" href="#tls-Sha2-alg">tls.Sha2.alg</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/sha2.blood#L39" target="_blank" rel="noopener" title="tls.Sha2.alg on GitHub">pkg/tls/sha2.blood ↗</a></div>

```blood sig
pub fn tls.Sha2.alg(h: Sha2) -> HashAlg
```

<div class="ref-item" id="tls-Sha2-finish_into" data-of="tls.Sha2"><a class="ref-name" href="#tls-Sha2-finish_into">tls.Sha2.finish_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/sha2.blood#L109" target="_blank" rel="noopener" title="tls.Sha2.finish_into on GitHub">pkg/tls/sha2.blood ↗</a></div>

```blood sig
pub fn tls.Sha2.finish_into(h: Sha2, mut out: [u8]) requires out.len == h.alg.len()
```

Writes the digest of everything absorbed so far to `out`, leaving `h` usable.

<div class="ref-item" id="tls-Sha2-finish_into_wipe" data-of="tls.Sha2"><a class="ref-name" href="#tls-Sha2-finish_into_wipe">tls.Sha2.finish_into_wipe</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/sha2.blood#L79" target="_blank" rel="noopener" title="tls.Sha2.finish_into_wipe on GitHub">pkg/tls/sha2.blood ↗</a></div>

```blood sig
pub fn tls.Sha2.finish_into_wipe(mut h: Sha2, mut out: [u8]) requires out.len >= h.alg.len()
```

Finishes `h` into `out` and wipes `h`'s active state directly in the caller's storage (`Inout`).

<div class="ref-item" id="tls-Sha2-fork" data-of="tls.Sha2"><a class="ref-name" href="#tls-Sha2-fork">tls.Sha2.fork</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/sha2.blood#L53" target="_blank" rel="noopener" title="tls.Sha2.fork on GitHub">pkg/tls/sha2.blood ↗</a></div>

```blood sig
pub fn tls.Sha2.fork(h: Sha2) -> Sha2
```

Copies a running SHA-2 state explicitly; the caller must consume both.

<div class="ref-item" id="tls-Sha2-is_wiped" data-of="tls.Sha2"><a class="ref-name" href="#tls-Sha2-is_wiped">tls.Sha2.is_wiped</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/sha2.blood#L69" target="_blank" rel="noopener" title="tls.Sha2.is_wiped on GitHub">pkg/tls/sha2.blood ↗</a></div>

```blood sig
pub fn tls.Sha2.is_wiped(h: Sha2) -> bool
```

Whether `h`'s active chaining state has been wiped in place.

<div class="ref-item" id="tls-Sha2-new" data-of="tls.Sha2"><a class="ref-name" href="#tls-Sha2-new">tls.Sha2.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/sha2.blood#L28" target="_blank" rel="noopener" title="tls.Sha2.new on GitHub">pkg/tls/sha2.blood ↗</a></div>

```blood sig
pub fn tls.Sha2.new(alg: HashAlg) -> Sha2
```

The initial hash value of `alg` (§5.3.3 for SHA-256, §5.3.4 for SHA-384, §5.3.5 for SHA-512).

<div class="ref-item" id="tls-Sha2-update" data-of="tls.Sha2"><a class="ref-name" href="#tls-Sha2-update">tls.Sha2.update</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/sha2.blood#L43" target="_blank" rel="noopener" title="tls.Sha2.update on GitHub">pkg/tls/sha2.blood ↗</a></div>

```blood sig
pub fn tls.Sha2.update(mut h: Sha2, data: [u8])
```

Absorbs `data`, any length, directly into `h`'s active field (§6.2.2, §6.4.2).

<div class="ref-item" id="tls-Sha2-wipe" data-of="tls.Sha2"><a class="ref-name" href="#tls-Sha2-wipe">tls.Sha2.wipe</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/sha2.blood#L102" target="_blank" rel="noopener" title="tls.Sha2.wipe on GitHub">pkg/tls/sha2.blood ↗</a></div>

```blood sig
pub fn tls.Sha2.wipe(move h: Sha2)
```

Zeroes `h` in place via `zeroize` before consuming its linear `WipeGuard`. Callers that
borrowed the local or hold an `owns_buf` wrapper should zeroize before moving (see `Secret32.wipe`).

<div class="ref-item" id="tls-Sha2-zeroize" data-of="tls.Sha2"><a class="ref-name" href="#tls-Sha2-zeroize">tls.Sha2.zeroize</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/sha2.blood#L59" target="_blank" rel="noopener" title="tls.Sha2.zeroize on GitHub">pkg/tls/sha2.blood ↗</a></div>

```blood sig
pub fn tls.Sha2.zeroize(mut h: Sha2)
```

Wipes `h`'s active chaining state and partial block directly in the caller's storage (`Inout`).

</div>

<div class="ref-item" id="tls-SignNonce"><a class="ref-name" href="#tls-SignNonce">tls.SignNonce</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/sign.blood#L8" target="_blank" rel="noopener" title="tls.SignNonce on GitHub">pkg/tls/sign.blood ↗</a></div>

```blood sig
pub linear struct tls.SignNonce
```

<div class="ref-item" id="tls-TlsHandshake"><a class="ref-name" href="#tls-TlsHandshake">tls.TlsHandshake</a><a class="ref-of" href="#of-tls-TlsHandshake">3 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/types.blood#L1094" target="_blank" rel="noopener" title="tls.TlsHandshake on GitHub">pkg/tls/types.blood ↗</a></div>

```blood sig
pub linear struct tls.TlsHandshake
```

A handshake in progress: it ends in `step` answering `Established`, in a failed `step`, or in
`abort`. Linear, so dropping or copying one is refused.

<div class="ref-members" id="of-tls-TlsHandshake">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="tls-TlsHandshake-abort" data-of="tls.TlsHandshake"><a class="ref-name" href="#tls-TlsHandshake-abort">tls.TlsHandshake.abort</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/handshake/client.blood#L315" target="_blank" rel="noopener" title="tls.TlsHandshake.abort on GitHub">pkg/tls/handshake/client.blood ↗</a></div>

```blood sig
pub fn tls.TlsHandshake.abort(move hs: TlsHandshake) -> Phase
```

Ends a handshake that will not finish and returns the phase it awaited (the `at` of the
`Error.Truncated` a caller raises). Its active state is wiped in the callee's incoming
slot before the linear guards are disarmed: end a handshake that will not finish with this
call rather than any in-place wipe, which the package keeps private (see `Secret32.wipe`).

<div class="ref-item" id="tls-TlsHandshake-client" data-of="tls.TlsHandshake"><a class="ref-name" href="#tls-TlsHandshake-client">tls.TlsHandshake.client</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/handshake.blood#L892" target="_blank" rel="noopener" title="tls.TlsHandshake.client on GitHub">pkg/tls/handshake.blood ↗</a></div>

```blood sig
pub fn tls.TlsHandshake.client(move cfg: ClientConfig, seed: [u8; 32], now: std.time.Timestamp) -> TlsHandshake
```

Starts one client handshake, consuming `cfg` without cloning its trust store. Use `Client`
to start multiple handshakes with the same configuration.

<div class="ref-item" id="tls-TlsHandshake-step" data-of="tls.TlsHandshake"><a class="ref-name" href="#tls-TlsHandshake-step">tls.TlsHandshake.step</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/handshake/client.blood#L264" target="_blank" rel="noopener" title="tls.TlsHandshake.step on GitHub">pkg/tls/handshake/client.blood ↗</a></div>

```blood sig
pub fn tls.TlsHandshake.step(move hs: TlsHandshake, mut rx: std.bytes.Bytes, mut tx: std.bytes.Bytes) -> Progress fails { Error }
```

Takes the handshake even when it fails. After every call, also a failed one, send what's in `tx`:
it can hold the client's last message or an alert.

</div>

<div class="ref-item" id="tls-TlsServer"><a class="ref-name" href="#tls-TlsServer">tls.TlsServer</a><a class="ref-of" href="#of-tls-TlsServer">3 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/types.blood#L904" target="_blank" rel="noopener" title="tls.TlsServer on GitHub">pkg/tls/types.blood ↗</a></div>

```blood sig
pub linear struct tls.TlsServer
```

A listener-owned configuration, shared across in-flight handshakes without cloning its keys.

<div class="ref-members" id="of-tls-TlsServer">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="tls-TlsServer-close" data-of="tls.TlsServer"><a class="ref-name" href="#tls-TlsServer-close">tls.TlsServer.close</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/handshake/server.blood#L68" target="_blank" rel="noopener" title="tls.TlsServer.close on GitHub">pkg/tls/handshake/server.blood ↗</a></div>

```blood sig
pub fn tls.TlsServer.close(move s: TlsServer)
```

Releases a listener handle and wipes its long-term private keys once the last handle drops.

<div class="ref-item" id="tls-TlsServer-from_config" data-of="tls.TlsServer"><a class="ref-name" href="#tls-TlsServer-from_config">tls.TlsServer.from_config</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/handshake/server.blood#L47" target="_blank" rel="noopener" title="tls.TlsServer.from_config on GitHub">pkg/tls/handshake/server.blood ↗</a></div>

```blood sig
pub fn tls.TlsServer.from_config(move cfg: ServerConfig) -> TlsServer fails { ServerConfigError }
```

Validates every identity, fallback and ALPN name before any handshake can encode them.

<div class="ref-item" id="tls-TlsServer-handshake" data-of="tls.TlsServer"><a class="ref-name" href="#tls-TlsServer-handshake">tls.TlsServer.handshake</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/handshake/server.blood#L63" target="_blank" rel="noopener" title="tls.TlsServer.handshake on GitHub">pkg/tls/handshake/server.blood ↗</a></div>

```blood sig
pub fn tls.TlsServer.handshake(s: TlsServer, seed: [u8; 32]) -> ServerHandshake
```

Starts waiting for ClientHello. The caller supplies 32 fresh cryptographic random bytes.

</div>

<div class="ref-item" id="tls-TrustAnchor"><a class="ref-name" href="#tls-TrustAnchor">tls.TrustAnchor</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/types.blood#L996" target="_blank" rel="noopener" title="tls.TrustAnchor on GitHub">pkg/tls/types.blood ↗</a></div>

```blood sig
pub struct tls.TrustAnchor { der: std.Vec<u8>, cert: Cert }
```

A certificate the verifier trusts outright (RFC 5280 §6.1.1 d): its name and key end a path.

- `cert: Cert`: `der` parsed: every range in it is a range of `der`.

<div class="ref-item" id="tls-TrustStore"><a class="ref-name" href="#tls-TrustStore">tls.TrustStore</a><a class="ref-of" href="#of-tls-TrustStore">12 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/types.blood#L1008" target="_blank" rel="noopener" title="tls.TrustStore on GitHub">pkg/tls/types.blood ↗</a></div>

```blood sig
pub struct tls.TrustStore
```

The anchors a path may end at, how many `CERTIFICATE` blocks `TrustStore.from_pem` skipped
because `Cert.parse_anchor` refused them, the precomputed SHA-256 chain digest over the
accepted anchors in insertion order, the sorted tagged SHA-256 deny keys (`TBSCertificate` when
strict DER `Certificate` outer-envelope TLV framing holds, exact bytes when that framing fails)
that the OS distrusts (refused anywhere on a path), and the fingerprint folding both. A plain
value: tests hand the verifier their own, so nothing that verifies needs a service.

<div class="ref-members" id="of-tls-TrustStore">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="tls-TrustStore-anchors" data-of="tls.TrustStore"><a class="ref-name" href="#tls-TrustStore-anchors">tls.TrustStore.anchors</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/trust.blood#L67" target="_blank" rel="noopener" title="tls.TrustStore.anchors on GitHub">pkg/tls/trust.blood ↗</a></div>

```blood sig
pub fn tls.TrustStore.anchors(t: TrustStore) -> [TrustAnchor] from { t }
```

The accepted trust anchors in insertion order, preserving each anchor's raw `der` and parsed
`cert`.

<div class="ref-item" id="tls-TrustStore-fingerprint" data-of="tls.TrustStore"><a class="ref-name" href="#tls-TrustStore-fingerprint">tls.TrustStore.fingerprint</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/trust.blood#L78" target="_blank" rel="noopener" title="tls.TrustStore.fingerprint on GitHub">pkg/tls/trust.blood ↗</a></div>

```blood sig
pub fn tls.TrustStore.fingerprint(t: TrustStore) -> [u8; 32]
```

Precomputed SHA-256 chain digest over the ordered, length-prefixed DER anchors in `t`
(maintained incrementally by `insert_der`), folded with the sorted deny set when it is not
empty (`insert_denied_der`), so connection pools can ensure a cached TLS socket is only reused
for requests using the same trust store in O(1) without rescanning anchors.

<div class="ref-item" id="tls-TrustStore-from_pem" data-of="tls.TrustStore"><a class="ref-name" href="#tls-TrustStore-from_pem">tls.TrustStore.from_pem</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/trust.blood#L168" target="_blank" rel="noopener" title="tls.TrustStore.from_pem on GitHub">pkg/tls/trust.blood ↗</a></div>

```blood sig
pub fn tls.TrustStore.from_pem(pem: [u8]) -> TrustStore fails { Error }
```

The anchors in a PEM bundle (RFC 7468 §2): every `-----BEGIN CERTIFICATE-----` block, in
order. Text outside blocks, and blocks with any other label, are skipped. A CERTIFICATE block
that decodes but is not a certificate this package can use as an anchor (`Cert.parse_anchor`
refuses it) is skipped too, because one odd root must not cost a machine all its HTTPS; a
store only ever shrinks by a skip. Fails `Error.Cert { fault: CertError.BadEncoding, depth: 0 }` for
armor that is broken: a block with no END line, a label that differs between BEGIN and END,
a CERTIFICATE block with nothing in it, or base64 that does not decode (whitespace between
lines is fine, CRLF included).

<div class="ref-item" id="tls-TrustStore-from_source" data-of="tls.TrustStore"><a class="ref-name" href="#tls-TrustStore-from_source">tls.TrustStore.from_source</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/trust.blood#L320" target="_blank" rel="noopener" title="tls.TrustStore.from_source on GitHub">pkg/tls/trust.blood ↗</a></div>

```blood sig
pub fn tls.TrustStore.from_source(src: std.sys.RootSource) -> TrustStore fails { Error }
```

A store from raw roots: a PEM bundle read as `TrustStore.from_pem` does, or DER certificates
read as `trust_store_from_ders` does, with every certificate in `denied` added to the deny set
(`insert_denied_der`) so OS distrust reaches leaves and intermediates, not only roots.

<div class="ref-item" id="tls-TrustStore-has_denied" data-of="tls.TrustStore"><a class="ref-name" href="#tls-TrustStore-has_denied">tls.TrustStore.has_denied</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/trust.blood#L131" target="_blank" rel="noopener" title="tls.TrustStore.has_denied on GitHub">pkg/tls/trust.blood ↗</a></div>

```blood sig
pub fn tls.TrustStore.has_denied(t: TrustStore) -> bool
```

Whether `t` holds at least one distrusted certificate (`insert_denied_der`). Callers can skip
per-certificate `TrustStore.is_denied` checks when this returns `false`.

<div class="ref-item" id="tls-TrustStore-insert_denied_der" data-of="tls.TrustStore"><a class="ref-name" href="#tls-TrustStore-insert_denied_der">tls.TrustStore.insert_denied_der</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/trust.blood#L115" target="_blank" rel="noopener" title="tls.TrustStore.insert_denied_der on GitHub">pkg/tls/trust.blood ↗</a></div>

```blood sig
pub fn tls.TrustStore.insert_denied_der(mut t: TrustStore, der: [u8])
```

Marks the certificate `der` as distrusted by the OS: `verify_server_chain` refuses it as the
leaf, as an intermediate, and as an anchor, even one added with `insert_der`. When `der` has
strict DER `Certificate` outer-envelope TLV framing (`SEQUENCE { SEQUENCE, SEQUENCE, BIT STRING }`
with no trailing bytes), the deny set is keyed by a tagged SHA-256 of the first `SEQUENCE`
(`TBSCertificate`) without decoding inner contents, so alternate outer signatures (such as ECDSA
`(r, n - s)`), certificates `Cert.parse` refuses, and envelopes with malformed inner fields (such
as an empty `BIT STRING`) all share that key. Input failing the outer framing check falls back to
a distinctly tagged SHA-256 of the exact bytes. Adding the same certificate (or bytes) twice
changes nothing.

<div class="ref-item" id="tls-TrustStore-insert_der" data-of="tls.TrustStore"><a class="ref-name" href="#tls-TrustStore-insert_der">tls.TrustStore.insert_der</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/trust.blood#L155" target="_blank" rel="noopener" title="tls.TrustStore.insert_der on GitHub">pkg/tls/trust.blood ↗</a></div>

```blood sig
pub fn tls.TrustStore.insert_der(mut t: TrustStore, der: [u8]) fails { CertRejected }
```

Adds the certificate `der` as an anchor, refusing what `Cert.parse_anchor` refuses:
everything `Cert.parse` refuses, and no more, but for a SHA-1 signature, which only a trust
anchor's own signature names and RFC 5280 §6.1 never verifies. A leaf or an intermediate with
one is still refused where a server sends it. An anchor that is not a CA that may sign
certificates is kept, but `verify_server_chain` trusts it only as itself, a pinned certificate.

<div class="ref-item" id="tls-TrustStore-is_denied" data-of="tls.TrustStore"><a class="ref-name" href="#tls-TrustStore-is_denied">tls.TrustStore.is_denied</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/trust.blood#L136" target="_blank" rel="noopener" title="tls.TrustStore.is_denied on GitHub">pkg/tls/trust.blood ↗</a></div>

```blood sig
pub fn tls.TrustStore.is_denied(t: TrustStore, der: [u8]) -> bool
```

Whether the OS distrusts the certificate `der` (`insert_denied_der`), matching by
`TBSCertificate` when the strict DER `Certificate` outer-envelope TLV framing holds (without
decoding inner contents) and by exact bytes when that outer framing check fails.

<div class="ref-item" id="tls-TrustStore-len" data-of="tls.TrustStore"><a class="ref-name" href="#tls-TrustStore-len">tls.TrustStore.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/trust.blood#L63" target="_blank" rel="noopener" title="tls.TrustStore.len on GitHub">pkg/tls/trust.blood ↗</a></div>

```blood sig
pub fn tls.TrustStore.len(t: TrustStore) -> u64
```

<div class="ref-item" id="tls-TrustStore-new" data-of="tls.TrustStore"><a class="ref-name" href="#tls-TrustStore-new">tls.TrustStore.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/trust.blood#L61" target="_blank" rel="noopener" title="tls.TrustStore.new on GitHub">pkg/tls/trust.blood ↗</a></div>

```blood sig
pub fn tls.TrustStore.new() -> TrustStore
```

A store that trusts nothing.

<div class="ref-item" id="tls-TrustStore-skipped" data-of="tls.TrustStore"><a class="ref-name" href="#tls-TrustStore-skipped">tls.TrustStore.skipped</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/trust.blood#L71" target="_blank" rel="noopener" title="tls.TrustStore.skipped on GitHub">pkg/tls/trust.blood ↗</a></div>

```blood sig
pub fn tls.TrustStore.skipped(t: TrustStore) -> u64
```

How many `CERTIFICATE` blocks `TrustStore.from_pem` skipped because `Cert.parse_anchor`
refused them (for example a v1 certificate, a 1024-bit RSA key, or an MD5 self-signature).

<div class="ref-item" id="tls-TrustStore-system" data-of="tls.TrustStore"><a class="ref-name" href="#tls-TrustStore-system">tls.TrustStore.system</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/trust.blood#L335" target="_blank" rel="noopener" title="tls.TrustStore.system on GitHub">pkg/tls/trust.blood ↗</a></div>

```blood sig
pub fn tls.TrustStore.system() -> TrustStore needs { std.sys.TlsRoots } fails { Error }
```

The system's anchors and the certificates the OS distrusts, loaded through the
capability-checked [`std.sys.TlsRoots`](std-sys.html#std-sys-TlsRoots) service: OS-agnostic and deterministically fakeable on
every target (including Windows) via `std.sys.TlsRoots.Empty` and
`std.sys.TlsRoots.Test`. Fails `Error.Io` when the underlying trust store cannot be read.

</div>

<div class="ref-item" id="tls-Verified"><a class="ref-name" href="#tls-Verified">tls.Verified</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/x509/verify.blood#L340" target="_blank" rel="noopener" title="tls.Verified on GitHub">pkg/tls/x509/verify.blood ↗</a></div>

```blood sig
pub struct tls.Verified { leaf: Cert, chain_len: u8 }
```

A server path that verified: its leaf, parsed, and how many certificates the path holds
below its anchor.

<div class="ref-item" id="tls-WipeGuard"><a class="ref-name" href="#tls-WipeGuard">tls.WipeGuard</a><a class="ref-of" href="#of-tls-WipeGuard">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/ct.blood#L23" target="_blank" rel="noopener" title="tls.WipeGuard on GitHub">pkg/tls/ct.blood ↗</a></div>

```blood sig
pub linear struct tls.WipeGuard
```

Linear token embedded in secret-bearing structs so the compiler rejects both implicit
copies and silent drops without calling the owner's `wipe` routine.

<div class="ref-members" id="of-tls-WipeGuard">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="tls-WipeGuard-new" data-of="tls.WipeGuard"><a class="ref-name" href="#tls-WipeGuard-new">tls.WipeGuard.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/ct.blood#L25" target="_blank" rel="noopener" title="tls.WipeGuard.new on GitHub">pkg/tls/ct.blood ↗</a></div>

```blood sig
pub fn tls.WipeGuard.new() -> WipeGuard
```

</div>


## Enums

<div class="ref-item" id="tls-AeadAlg"><a class="ref-name" href="#tls-AeadAlg">tls.AeadAlg</a><a class="ref-of" href="#of-tls-AeadAlg">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/types.blood#L38" target="_blank" rel="noopener" title="tls.AeadAlg on GitHub">pkg/tls/types.blood ↗</a></div>

```blood sig
pub enum tls.AeadAlg { Aes128Gcm, Aes256Gcm, ChaCha20Poly1305 }
```

A suite's record protection (RFC 8446 §5.2). Each takes a 12-byte nonce and adds a 16-byte tag.

<div class="ref-members" id="of-tls-AeadAlg">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="tls-AeadAlg-key_len" data-of="tls.AeadAlg"><a class="ref-name" href="#tls-AeadAlg-key_len">tls.AeadAlg.key_len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/types.blood#L40" target="_blank" rel="noopener" title="tls.AeadAlg.key_len on GitHub">pkg/tls/types.blood ↗</a></div>

```blood sig
pub fn tls.AeadAlg.key_len(a: AeadAlg) -> u64
```

</div>

<div class="ref-item" id="tls-Alert"><a class="ref-name" href="#tls-Alert">tls.Alert</a><a class="ref-of" href="#of-tls-Alert">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/types.blood#L248" target="_blank" rel="noopener" title="tls.Alert on GitHub">pkg/tls/types.blood ↗</a></div>

```blood sig
pub enum tls.Alert { CloseNotify, UnexpectedMessage, BadRecordMac, RecordOverflow, BadCertificate, UnsupportedCertificate, CertificateExpired, IllegalParameter, UnknownCa, DecodeError, DecryptError, ProtocolVersion, InternalError, HandshakeFailure, InsufficientSecurity, CertificateRequired, UnrecognizedName, NoApplicationProtocol, MissingExtension, UnsupportedExtension }
```

RFC 8446 §6: the alerts this implementation sends. A peer's alert is kept as the byte it
sent (`Error.Alert`), since a peer may send any.

<div class="ref-members" id="of-tls-Alert">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="tls-Alert-code" data-of="tls.Alert"><a class="ref-name" href="#tls-Alert-code">tls.Alert.code</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/types.blood#L271" target="_blank" rel="noopener" title="tls.Alert.code on GitHub">pkg/tls/types.blood ↗</a></div>

```blood sig
pub fn tls.Alert.code(a: Alert) -> u8
```

</div>

<div class="ref-item" id="tls-Cert-San"><a class="ref-name" href="#tls-Cert-San">tls.Cert.San</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/x509/san.blood#L12" target="_blank" rel="noopener" title="tls.Cert.San on GitHub">pkg/tls/x509/san.blood ↗</a></div>

```blood sig
pub enum tls.Cert.San { Dns (str), Uri (str), Ip (std.sys.IpAddr), Email (str) }
```

One supported GeneralName from subjectAltName (RFC 5280 §4.2.1.6). Text values are owned
ASCII strings with the original spelling, including URI case and percent escapes.

<div class="ref-item" id="tls-CertError"><a class="ref-name" href="#tls-CertError">tls.CertError</a><a class="ref-of" href="#of-tls-CertError">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/types.blood#L399" target="_blank" rel="noopener" title="tls.CertError on GitHub">pkg/tls/types.blood ↗</a></div>

```blood sig
pub enum tls.CertError { BadEncoding, NotVersion3, UnsupportedKey, UnsupportedSignature, BadSignature, NotYetValid, Expired, UnknownIssuer, NotCa, CaAsLeaf, PathLenExceeded, ChainTooDeep, KeyUsage, ExtendedKeyUsage, UnknownCriticalExtension, NameMismatch, NameConstraints, ConstraintBudget, SignatureBudget }
```

Why a certificate path was refused (RFC 5280 §6, in the webpki profile: SAN only, never CN).

- `BadEncoding`: Not canonical DER, or not the grammar of RFC 5280 §4.1.
- `NotVersion3`: Not an X.509 v3 certificate.
- `UnsupportedKey`: A key this package does not verify with: an unknown algorithm or curve, a point off its curve, an RSA modulus outside 2048..=8192 bits, an RSA exponent that is even or under 65537.
- `UnsupportedSignature`: A signature algorithm this package does not verify, one that does not fit the issuer's key, or one whose two copies in the certificate disagree.
- `BadSignature`: The issuer's key does not verify the signature.
- `NotYetValid`: `now` is before notBefore.
- `Expired`: `now` is after notAfter.
- `UnknownIssuer`: No path reaches a trust anchor.
- `NotCa`: An issuer whose basicConstraints does not say `cA`.
- `CaAsLeaf`: The leaf says `cA`.
- `PathLenExceeded`: More intermediates under an issuer or trust anchor than its pathLenConstraint allows, self-issued ones not counted (RFC 5280 §6.1.2(k), §6.1.4(l)).
- `ChainTooDeep`: More than 8 certificates below the anchor, the leaf included.
- `KeyUsage`: keyUsage is present and lacks keyCertSign (an issuer), or lacks digitalSignature or asserts keyCertSign (the leaf, which does not say cA: RFC 5280 §4.2.1.3).
- `ExtendedKeyUsage`: The extended key usage does not permit the requested purpose (serverAuth or clientAuth).
- `UnknownCriticalExtension`: A critical extension this package does not process (RFC 5280 §4.2).
- `NameMismatch`: No subjectAltName covers the name the client asked for.
- `NameConstraints`: A name the path's nameConstraints exclude or do not permit, or one of a constrained form this package does not compare.
- `ConstraintBudget`: More than 1,024 name-against-subtree comparisons (CVE-2023-0464, CVE-2024-0567).
- `SignatureBudget`: More than `X509_SIGNATURE_BUDGET` (32) signature checks while searching for a path.

<div class="ref-members" id="of-tls-CertError">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="tls-CertError-alert" data-of="tls.CertError"><a class="ref-name" href="#tls-CertError-alert">tls.CertError.alert</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/types.blood#L445" target="_blank" rel="noopener" title="tls.CertError.alert on GitHub">pkg/tls/types.blood ↗</a></div>

```blood sig
pub fn tls.CertError.alert(e: CertError) -> Alert
```

</div>

<div class="ref-item" id="tls-CertWriteError"><a class="ref-name" href="#tls-CertWriteError">tls.CertWriteError</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/x509/write.blood#L20" target="_blank" rel="noopener" title="tls.CertWriteError on GitHub">pkg/tls/x509/write.blood ↗</a></div>

```blood sig
pub enum tls.CertWriteError { EmptyName, InvalidValidity, LongName, InvalidNameEncoding, NameNul, InvalidSerial, BadKey, BadHost, BadUri, BadCa { fault: CertError }, CaKeyMismatch }
```

<div class="ref-item" id="tls-CipherSuite"><a class="ref-name" href="#tls-CipherSuite">tls.CipherSuite</a><a class="ref-of" href="#of-tls-CipherSuite">4 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/types.blood#L53" target="_blank" rel="noopener" title="tls.CipherSuite on GitHub">pkg/tls/types.blood ↗</a></div>

```blood sig
pub enum tls.CipherSuite { Aes128GcmSha256, Aes256GcmSha384, ChaCha20Poly1305Sha256 }
```

Every ClientHello offers the three RFC 8446 §B.4 suites, including mandatory AES-128-GCM (§9.1).

<div class="ref-members" id="of-tls-CipherSuite">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="tls-CipherSuite-aead" data-of="tls.CipherSuite"><a class="ref-name" href="#tls-CipherSuite-aead">tls.CipherSuite.aead</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/types.blood#L74" target="_blank" rel="noopener" title="tls.CipherSuite.aead on GitHub">pkg/tls/types.blood ↗</a></div>

```blood sig
pub fn tls.CipherSuite.aead(s: CipherSuite) -> AeadAlg
```

<div class="ref-item" id="tls-CipherSuite-code" data-of="tls.CipherSuite"><a class="ref-name" href="#tls-CipherSuite-code">tls.CipherSuite.code</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/types.blood#L58" target="_blank" rel="noopener" title="tls.CipherSuite.code on GitHub">pkg/tls/types.blood ↗</a></div>

```blood sig
pub fn tls.CipherSuite.code(s: CipherSuite) -> u16
```

<div class="ref-item" id="tls-CipherSuite-from_code" data-of="tls.CipherSuite"><a class="ref-name" href="#tls-CipherSuite-from_code">tls.CipherSuite.from_code</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/types.blood#L82" target="_blank" rel="noopener" title="tls.CipherSuite.from_code on GitHub">pkg/tls/types.blood ↗</a></div>

```blood sig
pub fn tls.CipherSuite.from_code(code: u16) -> Option<CipherSuite>
```

<div class="ref-item" id="tls-CipherSuite-hash" data-of="tls.CipherSuite"><a class="ref-name" href="#tls-CipherSuite-hash">tls.CipherSuite.hash</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/types.blood#L66" target="_blank" rel="noopener" title="tls.CipherSuite.hash on GitHub">pkg/tls/types.blood ↗</a></div>

```blood sig
pub fn tls.CipherSuite.hash(s: CipherSuite) -> HashAlg
```

</div>

<div class="ref-item" id="tls-Curve"><a class="ref-name" href="#tls-Curve">tls.Curve</a><a class="ref-of" href="#of-tls-Curve">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/ecdsa.blood#L20" target="_blank" rel="noopener" title="tls.Curve on GitHub">pkg/tls/ecdsa.blood ↗</a></div>

```blood sig
pub enum tls.Curve { P256, P384 }
```

<div class="ref-members" id="of-tls-Curve">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="tls-Curve-len" data-of="tls.Curve"><a class="ref-name" href="#tls-Curve-len">tls.Curve.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/ecdsa.blood#L23" target="_blank" rel="noopener" title="tls.Curve.len on GitHub">pkg/tls/ecdsa.blood ↗</a></div>

```blood sig
pub fn tls.Curve.len(c: Curve) -> u64
```

Bytes of a field element, and of a scalar.

</div>

<div class="ref-item" id="tls-Error"><a class="ref-name" href="#tls-Error">tls.Error</a><a class="ref-of" href="#of-tls-Error">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/types.blood#L471" target="_blank" rel="noopener" title="tls.Error on GitHub">pkg/tls/types.blood ↗</a></div>

```blood sig
pub enum tls.Error { Cert { fault: CertError, depth: u8 }, Alert { code: u8, at: Phase }, Protocol { rule: Rule, at: Phase }, Truncated { at: Phase }, Io { fault: std.sys.IoError }, Disabled }
```

Everything a connection can fail with. A closed set: a caller matches every case.

- `Cert { fault: CertError, depth: u8 }`: The peer's certificate path was refused at `depth` certificates above the leaf.
- `Alert { code: u8, at: Phase }`: The peer sent a fatal alert.
- `Protocol { rule: Rule, at: Phase }`: The peer broke a rule of the protocol.
- `Truncated { at: Phase }`: The transport ended with no `close_notify`: the stream may have been cut (RFC 8446 §6.1). The engine never sees the transport, so the caller that does raises this, with `TlsHandshake.abort()` naming the phase or `Phase.Connected` for a session.
- `Disabled`: The active `Tls` layer refuses TLS operations (such as `tls.Disabled`) or does not implement the requested role (such as server-side TLS on a client-only backend).

<div class="ref-members" id="of-tls-Error">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="tls-Error-alert" data-of="tls.Error"><a class="ref-name" href="#tls-Error-alert">tls.Error.alert</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/types.blood#L489" target="_blank" rel="noopener" title="tls.Error.alert on GitHub">pkg/tls/types.blood ↗</a></div>

```blood sig
pub fn tls.Error.alert(e: Error) -> Option<Alert>
```

The alert a failure is answered with, or `None` when there is nobody to tell.

</div>

<div class="ref-item" id="tls-Frame"><a class="ref-name" href="#tls-Frame">tls.Frame</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/record.blood#L38" target="_blank" rel="noopener" title="tls.Frame on GitHub">pkg/tls/record.blood ↗</a></div>

```blood sig
pub enum tls.Frame { Partial, Whole { kind: RecordKind, len: u64 } }
```

What the front of a receive buffer holds.

- `Partial`: Not yet one whole record: read more.
- `Whole { kind: RecordKind, len: u64 }`: A whole record of outer type `kind`: `len` body bytes after the 5-byte header.

<div class="ref-item" id="tls-Group"><a class="ref-name" href="#tls-Group">tls.Group</a><a class="ref-of" href="#of-tls-Group">3 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/types.blood#L90" target="_blank" rel="noopener" title="tls.Group on GitHub">pkg/tls/types.blood ↗</a></div>

```blood sig
pub enum tls.Group { X25519, Secp256r1, Secp384r1 }
```

A key-exchange group (RFC 8446 §4.2.7). `X25519MLKEM768` (0x11ec) joins here with its module:
nothing may assume a share is at most 97 bytes (its is 1,216).

<div class="ref-members" id="of-tls-Group">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="tls-Group-code" data-of="tls.Group"><a class="ref-name" href="#tls-Group-code">tls.Group.code</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/types.blood#L106" target="_blank" rel="noopener" title="tls.Group.code on GitHub">pkg/tls/types.blood ↗</a></div>

```blood sig
pub fn tls.Group.code(g: Group) -> u16
```

<div class="ref-item" id="tls-Group-from_code" data-of="tls.Group"><a class="ref-name" href="#tls-Group-from_code">tls.Group.from_code</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/types.blood#L124" target="_blank" rel="noopener" title="tls.Group.from_code on GitHub">pkg/tls/types.blood ↗</a></div>

```blood sig
pub fn tls.Group.from_code(code: u16) -> Option<Group>
```

Decodes a wire code point for an offered group in `GROUPS`.

<div class="ref-item" id="tls-Group-share_len" data-of="tls.Group"><a class="ref-name" href="#tls-Group-share_len">tls.Group.share_len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/types.blood#L115" target="_blank" rel="noopener" title="tls.Group.share_len on GitHub">pkg/tls/types.blood ↗</a></div>

```blood sig
pub fn tls.Group.share_len(g: Group) -> u64
```

Bytes of a KeyShareEntry's `key_exchange` (§4.2.8.2): a u-coordinate, or an uncompressed point.

</div>

<div class="ref-item" id="tls-HashAlg"><a class="ref-name" href="#tls-HashAlg">tls.HashAlg</a><a class="ref-of" href="#of-tls-HashAlg">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/types.blood#L13" target="_blank" rel="noopener" title="tls.HashAlg on GitHub">pkg/tls/types.blood ↗</a></div>

```blood sig
pub enum tls.HashAlg { Sha256, Sha384, Sha512 }
```

The SHA-2 a suite runs its transcript and key schedule on (RFC 8446 §B.4), and a signature
its digest.

<div class="ref-members" id="of-tls-HashAlg">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="tls-HashAlg-block_len" data-of="tls.HashAlg"><a class="ref-name" href="#tls-HashAlg-block_len">tls.HashAlg.block_len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/types.blood#L25" target="_blank" rel="noopener" title="tls.HashAlg.block_len on GitHub">pkg/tls/types.blood ↗</a></div>

```blood sig
pub fn tls.HashAlg.block_len(h: HashAlg) -> u64
```

Message block bytes, which HMAC pads its key to (RFC 2104 §2).

<div class="ref-item" id="tls-HashAlg-len" data-of="tls.HashAlg"><a class="ref-name" href="#tls-HashAlg-len">tls.HashAlg.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/types.blood#L16" target="_blank" rel="noopener" title="tls.HashAlg.len on GitHub">pkg/tls/types.blood ↗</a></div>

```blood sig
pub fn tls.HashAlg.len(h: HashAlg) -> u64
```

Digest bytes (FIPS 180-4 §1).

</div>

<div class="ref-item" id="tls-io-Drive"><a class="ref-name" href="#tls-io-Drive">tls.io.Drive</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/io/stream.blood#L28" target="_blank" rel="noopener" title="tls.io.Drive on GitHub">pkg/tls/io/stream.blood ↗</a></div>

```blood sig
pub enum tls.io.Drive { Waiting { hs: Handshake }, Open { stream: Stream } }
```

<div class="ref-item" id="tls-io-Flow"><a class="ref-name" href="#tls-io-Flow">tls.io.Flow</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/io/wire.blood#L9" target="_blank" rel="noopener" title="tls.io.Flow on GitHub">pkg/tls/io/wire.blood ↗</a></div>

```blood sig
pub enum tls.io.Flow { Moved { n: u64 }, Blocked, Ended, Failed { error: tls.Error } }
```

<div class="ref-item" id="tls-io-Flush"><a class="ref-name" href="#tls-io-Flush">tls.io.Flush</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/io/wire.blood#L12" target="_blank" rel="noopener" title="tls.io.Flush on GitHub">pkg/tls/io/wire.blood ↗</a></div>

```blood sig
pub enum tls.io.Flush { Done, Pending, Failed { error: tls.Error } }
```

<div class="ref-item" id="tls-io-HandshakeError"><a class="ref-name" href="#tls-io-HandshakeError">tls.io.HandshakeError</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/io/stream.blood#L26" target="_blank" rel="noopener" title="tls.io.HandshakeError on GitHub">pkg/tls/io/stream.blood ↗</a></div>

```blood sig
pub enum tls.io.HandshakeError { Timeout, Io, Protocol }
```

<div class="ref-item" id="tls-io-Shutdown"><a class="ref-name" href="#tls-io-Shutdown">tls.io.Shutdown</a><a class="ref-of" href="#of-tls-io-Shutdown">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/io/stream.blood#L496" target="_blank" rel="noopener" title="tls.io.Shutdown on GitHub">pkg/tls/io/stream.blood ↗</a></div>

```blood sig
pub enum tls.io.Shutdown { Done, Pending { closing: Closing }, Failed { error: tls.Error } }
```

Outcome of initiating or driving a graceful TLS write shutdown. Linear via `Pending { closing }`
so a pending descriptor cannot be dropped silently; call `Shutdown.close` for best-effort close.

<div class="ref-members" id="of-tls-io-Shutdown">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="tls-io-Shutdown-close" data-of="tls.io.Shutdown"><a class="ref-name" href="#tls-io-Shutdown-close">tls.io.Shutdown.close</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/io/stream.blood#L542" target="_blank" rel="noopener" title="tls.io.Shutdown.close on GitHub">pkg/tls/io/stream.blood ↗</a></div>

```blood sig
pub fn tls.io.Shutdown.close(move s: Shutdown) -> Flush needs { std.sys.Net }
```

Closes any pending `Closing` handle and flattens the outcome into a `Flush`.

</div>

<div class="ref-item" id="tls-Opened"><a class="ref-name" href="#tls-Opened">tls.Opened</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/types.blood#L1125" target="_blank" rel="noopener" title="tls.Opened on GitHub">pkg/tls/types.blood ↗</a></div>

```blood sig
pub enum tls.Opened { NeedMore, Data, Handled, PeerClosed }
```

What one `Session.open` did with the front of its receive buffer.

- `NeedMore`: No whole record has arrived: read more.
- `Data`: One record of application data was appended to `plain` (possibly none of it: an empty record is legal, §5.1).
- `Handled`: A record was absorbed and nothing came out: a NewSessionTicket dropped, a KeyUpdate applied, part of a message that spans records, `user_canceled` at warning level.
- `PeerClosed`: The peer's `close_notify`: nothing follows. Answer with `close_notify`.

<div class="ref-item" id="tls-Phase"><a class="ref-name" href="#tls-Phase">tls.Phase</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/types.blood#L303" target="_blank" rel="noopener" title="tls.Phase on GitHub">pkg/tls/types.blood ↗</a></div>

```blood sig
pub enum tls.Phase { ClientHello, ServerHello, EncryptedExtensions, Certificate, CertificateVerify, Finished, Connected }
```

What the connection was waiting for when it failed.

<div class="ref-item" id="tls-Progress"><a class="ref-name" href="#tls-Progress">tls.Progress</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/types.blood#L1116" target="_blank" rel="noopener" title="tls.Progress on GitHub">pkg/tls/types.blood ↗</a></div>

```blood sig
pub enum tls.Progress { NeedMore { hs: TlsHandshake }, Established { session: Session, peer: PeerInfo } }
```

What one `TlsHandshake.step` left the caller holding. Structurally linear via `TlsHandshake`
and `Session`, so external callers can match variants without breaking linear sealing.

- `NeedMore { hs: TlsHandshake }`: Send what `step` appended to `tx`, read more into `rx`, and step again.
- `Established { session: Session, peer: PeerInfo }`: Finished both ways and the peer's certificate path verified.

<div class="ref-item" id="tls-PublicKey"><a class="ref-name" href="#tls-PublicKey">tls.PublicKey</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/types.blood#L234" target="_blank" rel="noopener" title="tls.PublicKey on GitHub">pkg/tls/types.blood ↗</a></div>

```blood sig
pub enum tls.PublicKey { Rsa { n: std.bytes.Span, e: std.bytes.Span, form: RsaForm }, P256 { point: std.bytes.Span }, P384 { point: std.bytes.Span }, Ed25519 { key: std.bytes.Span } }
```

A subject public key (RFC 5280 §4.1.2.7), each part a range of the DER it was read from.

- `Rsa { n: std.bytes.Span, e: std.bytes.Span, form: RsaForm }`: Modulus and public exponent as big-endian magnitudes with no leading zero byte.
- `P256 { point: std.bytes.Span }`: `id-ecPublicKey` on secp256r1: the 65-byte uncompressed point (SEC 1 §2.3.3).
- `P384 { point: std.bytes.Span }`: `id-ecPublicKey` on secp384r1: the 97-byte uncompressed point.
- `Ed25519 { key: std.bytes.Span }`: `id-Ed25519`: the 32-byte key (RFC 8410 §4).

<div class="ref-item" id="tls-RecordKind"><a class="ref-name" href="#tls-RecordKind">tls.RecordKind</a><a class="ref-of" href="#of-tls-RecordKind">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/types.blood#L532" target="_blank" rel="noopener" title="tls.RecordKind on GitHub">pkg/tls/types.blood ↗</a></div>

```blood sig
pub enum tls.RecordKind { ChangeCipherSpec, Alert, Handshake, ApplicationData }
```

RFC 8446 §5.1 ContentType.

<div class="ref-members" id="of-tls-RecordKind">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="tls-RecordKind-code" data-of="tls.RecordKind"><a class="ref-name" href="#tls-RecordKind-code">tls.RecordKind.code</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/types.blood#L534" target="_blank" rel="noopener" title="tls.RecordKind.code on GitHub">pkg/tls/types.blood ↗</a></div>

```blood sig
pub fn tls.RecordKind.code(k: RecordKind) -> u8
```

<div class="ref-item" id="tls-RecordKind-from_code" data-of="tls.RecordKind"><a class="ref-name" href="#tls-RecordKind-from_code">tls.RecordKind.from_code</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/types.blood#L544" target="_blank" rel="noopener" title="tls.RecordKind.from_code on GitHub">pkg/tls/types.blood ↗</a></div>

```blood sig
pub fn tls.RecordKind.from_code(code: u8) -> Option<RecordKind>
```

</div>

<div class="ref-item" id="tls-RsaForm"><a class="ref-name" href="#tls-RsaForm">tls.RsaForm</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/types.blood#L230" target="_blank" rel="noopener" title="tls.RsaForm on GitHub">pkg/tls/types.blood ↗</a></div>

```blood sig
pub enum tls.RsaForm { Rsae, Pss, PssFixed { hash: HashAlg } }
```

Which OID an RSA key was published under: `rsaEncryption`, unrestricted `id-RSASSA-PSS`, or
`id-RSASSA-PSS` parameterized to one hash (RFC 4055 §1.2, §3.1).

<div class="ref-item" id="tls-Rule"><a class="ref-name" href="#tls-Rule">tls.Rule</a><a class="ref-of" href="#of-tls-Rule">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/types.blood#L307" target="_blank" rel="noopener" title="tls.Rule on GitHub">pkg/tls/types.blood ↗</a></div>

```blood sig
pub enum tls.Rule { BadRecord, RecordOverflow, BadRecordMac, SeqOverflow, UnexpectedMessage, KeyBoundary, Decode, IllegalParameter, VersionDowngrade, UnsupportedExtension, MissingExtension, UnrecognizedName, NoApplicationProtocol, NoCommonSuite, NoCommonSignature, NoCommonGroup, SecondHelloRetry, BadKeyShare, UnsupportedPsk, BadSignatureScheme, BadCertificateVerify, BadFinished, ChainTooLarge, Renegotiation, BadChangeCipherSpec, InternalError }
```

A rule of RFC 8446 the peer broke. `Rule.alert` is the alert it is refused with (§6.2).

- `BadRecord`: §5.1, §5.4: a record that is not TLS 1.3's: an unknown content type, an empty handshake or alert fragment, or a protected record whose cleartext is all zeros.
- `RecordOverflow`: §5.1, §5.2: a fragment over 2^14 bytes, or a protected record over 2^14 + 256.
- `BadRecordMac`: §5.2: the AEAD refused the record.
- `SeqOverflow`: §5.3, §5.5: the record sequence number would wrap or reached the per-key read limit.
- `UnexpectedMessage`: §4: a handshake message this state does not take.
- `KeyBoundary`: §5.1: a handshake message that straddles a key change.
- `Decode`: §6.2: a message that does not parse: a length that overruns, bytes left over.
- `IllegalParameter`: §6.2: a field that parses and is not allowed: a suite or group never offered, a session id that is not the echo, a compression method, an ALPN protocol never offered, a HelloRetryRequest that changes nothing (§4.1.4), the `DOWNGRD` sentinel in a ServerHello's random (§4.1.3), a supported_versions that selects anything but TLS 1.3 (§4.2.1), an extension type twice in one block (§4.2), an alert level that is neither 1 nor 2 (§6).
- `VersionDowngrade`: §D.1: the server selected no version with supported_versions, which is TLS 1.2 or below, never spoken here.
- `UnsupportedExtension`: §4.2: an extension never asked for, or in a message it may not appear in.
- `MissingExtension`: §9.2: a mandatory extension is absent.
- `UnrecognizedName`: RFC 6066 §3: no configured identity matches the requested name or fallback.
- `NoApplicationProtocol`: RFC 7301 §3.2: ALPN was offered and no protocol overlaps.
- `NoCommonSuite`: §4.2.1, §4.2.3, §4.2.7: no suite, signature scheme or group both peers support.
- `SecondHelloRetry`: §4.1.4: a second HelloRetryRequest.
- `BadKeyShare`: §4.2.8: a key share of the wrong length, off its curve, at infinity, or whose X25519 result is all zero.
- `UnsupportedPsk`: §4.2.11: a pre-shared key or early data selected; neither is ever offered.
- `BadSignatureScheme`: §4.4.3: CertificateVerify under a scheme that was not offered, may not sign a handshake, or does not fit the leaf's key.
- `BadCertificateVerify`: §4.4.3: the CertificateVerify signature does not verify.
- `BadFinished`: §4.4.4: Finished does not match the transcript.
- `ChainTooLarge`: The Certificate message is over 64 KiB, which is refused before anything in it is parsed.
- `Renegotiation`: §4.1.2, §4.6.2: renegotiation or post-handshake authentication, neither of which exists here.
- `BadChangeCipherSpec`: §5: a `change_cipher_spec` that is not the single byte 0x01, or one outside the handshake.
- `InternalError`: §6.2: an internal failure unrelated to the peer (such as an RSA-CRT signing fault check).

<div class="ref-members" id="of-tls-Rule">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="tls-Rule-alert" data-of="tls.Rule"><a class="ref-name" href="#tls-Rule-alert">tls.Rule.alert</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/types.blood#L368" target="_blank" rel="noopener" title="tls.Rule.alert on GitHub">pkg/tls/types.blood ↗</a></div>

```blood sig
pub fn tls.Rule.alert(r: Rule) -> Alert
```

</div>

<div class="ref-item" id="tls-ServerConfigError"><a class="ref-name" href="#tls-ServerConfigError">tls.ServerConfigError</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/types.blood#L834" target="_blank" rel="noopener" title="tls.ServerConfigError on GitHub">pkg/tls/types.blood ↗</a></div>

```blood sig
pub enum tls.ServerConfigError { EmptyChain, ChainTooLarge, BadPem, EncryptedKey, UnsupportedKey, KeyMismatch, BadChain { fault: CertError, depth: u8 }, BadFallback, BadName }
```

<div class="ref-item" id="tls-ServerKeyKind"><a class="ref-name" href="#tls-ServerKeyKind">tls.ServerKeyKind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/types.blood#L572" target="_blank" rel="noopener" title="tls.ServerKeyKind on GitHub">pkg/tls/types.blood ↗</a></div>

```blood sig
pub enum tls.ServerKeyKind { Ed25519, P256, P384, Rsa }
```

A server signing key, linear and never implicitly cloned. Its fields are `priv` so callers
cannot inspect raw key bytes or forge an unvalidated key, and `WipeGuard` forces `wipe` (or,
internally/in harnesses, `zeroize` + `tls.internal.disarm_server_key`) on every path.
`secret` is one caller-owned buffer, so wipe reaches the real slot rather than an
enum-payload copy.

<div class="ref-item" id="tls-ServerName"><a class="ref-name" href="#tls-ServerName">tls.ServerName</a><a class="ref-of" href="#of-tls-ServerName">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/types.blood#L556" target="_blank" rel="noopener" title="tls.ServerName on GitHub">pkg/tls/types.blood ↗</a></div>

```blood sig
pub enum tls.ServerName { Dns { name: str }, Ip4 { addr: u32 }, Ip6 { hi: u64, lo: u64 } }
```

Who the client means to reach (RFC 9525 §3). Built by `ServerName.parse` (x509.blood).

- `Dns { name: str }`: A DNS name in lowercase ASCII (A-labels), no trailing dot: sent as SNI (RFC 6066 §3) and matched against `dNSName` subject alternative names.
- `Ip4 { addr: u32 }`: An IPv4 literal, big-endian: never sent as SNI, matched against a 4-byte `iPAddress`.
- `Ip6 { hi: u64, lo: u64 }`: An IPv6 literal as its two big-endian halves, matched against a 16-byte `iPAddress`.

<div class="ref-members" id="of-tls-ServerName">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="tls-ServerName-parse" data-of="tls.ServerName"><a class="ref-name" href="#tls-ServerName-parse">tls.ServerName.parse</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/x509/name.blood#L560" target="_blank" rel="noopener" title="tls.ServerName.parse on GitHub">pkg/tls/x509/name.blood ↗</a></div>

```blood sig
pub fn tls.ServerName.parse(host: str) -> ServerName fails { BadServerName }
```

Reads a host as the name to verify (RFC 9525 §6.1): an IPv4 dotted quad (four decimal octets,
no leading zeros), an IPv6 literal (RFC 4291 §2.2, with or without `[` `]`), or a DNS name,
lowercased, one trailing dot dropped, each label 1 to 63 bytes of letters, digits, `-` and
`_`, 253 bytes at most in all. A host whose last label is all digits is an IPv4 address or
nothing, so `192.0.2` and `192.0.2.07` are refused, not read as names. Other numeric IPv4
spellings, including hex components, are also refused. A U-label must arrive as its A-label:
a byte over 0x7f is refused, and so is a wildcard.

</div>

<div class="ref-item" id="tls-ServerProgress"><a class="ref-name" href="#tls-ServerProgress">tls.ServerProgress</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/types.blood#L953" target="_blank" rel="noopener" title="tls.ServerProgress on GitHub">pkg/tls/types.blood ↗</a></div>

```blood sig
pub enum tls.ServerProgress { NeedMore { hs: ServerHandshake }, Established { session: Session, peer: ServerPeer } }
```

What one server step left the caller holding.

<div class="ref-item" id="tls-SigAlg"><a class="ref-name" href="#tls-SigAlg">tls.SigAlg</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/types.blood#L132" target="_blank" rel="noopener" title="tls.SigAlg on GitHub">pkg/tls/types.blood ↗</a></div>

```blood sig
pub enum tls.SigAlg { RsaPkcs1 { hash: HashAlg }, RsaPss { hash: HashAlg }, Ecdsa { hash: HashAlg }, Ed25519, RsaPkcs1Sha1, EcdsaSha1 }
```

How a signature was made: its padding or curve family, and its digest (RFC 5280 §4.1.1.2,
RFC 8446 §4.2.3).

- `RsaPkcs1 { hash: HashAlg }`: RSASSA-PKCS1-v1_5 (RFC 8017 §8.2): certificates only, never a handshake.
- `RsaPss { hash: HashAlg }`: RSASSA-PSS (RFC 8017 §8.1) with MGF1 over `hash` and a salt as long as the digest.
- `Ecdsa { hash: HashAlg }`: ECDSA (FIPS 186-5 §6) over the key's own curve.
- `Ed25519`: Ed25519 (RFC 8032 §5.1), which hashes for itself.
- `RsaPkcs1Sha1`: sha1WithRSAEncryption (RFC 3279 §2). Only a trust anchor's own signature names one, and RFC 5280 §6.1 never verifies that, so no path uses it: a leaf or an intermediate signed with it is refused where it is parsed.
- `EcdsaSha1`: ecdsa-with-SHA1 (RFC 3279 §2), a trust anchor's own signature alone, as `RsaPkcs1Sha1`.

<div class="ref-item" id="tls-SigScheme"><a class="ref-name" href="#tls-SigScheme">tls.SigScheme</a><a class="ref-of" href="#of-tls-SigScheme">4 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/types.blood#L153" target="_blank" rel="noopener" title="tls.SigScheme on GitHub">pkg/tls/types.blood ↗</a></div>

```blood sig
pub enum tls.SigScheme { EcdsaP256Sha256, EcdsaP384Sha384, Ed25519, RsaPssRsaeSha256, RsaPssRsaeSha384, RsaPssRsaeSha512, RsaPssPssSha256, RsaPssPssSha384, RsaPssPssSha512 }
```

A signature scheme CertificateVerify may use (RFC 8446 §4.2.3, §4.4.3). RSASSA-PKCS1-v1_5 and
SHA-1 are not variants, so a handshake signature made with one has no value to be checked
under: `from_code` answers `None` and the handshake refuses it (`Rule.BadSignatureScheme`).

<div class="ref-members" id="of-tls-SigScheme">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="tls-SigScheme-alg" data-of="tls.SigScheme"><a class="ref-name" href="#tls-SigScheme-alg">tls.SigScheme.alg</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/types.blood#L196" target="_blank" rel="noopener" title="tls.SigScheme.alg on GitHub">pkg/tls/types.blood ↗</a></div>

```blood sig
pub fn tls.SigScheme.alg(s: SigScheme) -> SigAlg
```

The signature a scheme stands for.

<div class="ref-item" id="tls-SigScheme-code" data-of="tls.SigScheme"><a class="ref-name" href="#tls-SigScheme-code">tls.SigScheme.code</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/types.blood#L176" target="_blank" rel="noopener" title="tls.SigScheme.code on GitHub">pkg/tls/types.blood ↗</a></div>

```blood sig
pub fn tls.SigScheme.code(s: SigScheme) -> u16
```

<div class="ref-item" id="tls-SigScheme-from_code" data-of="tls.SigScheme"><a class="ref-name" href="#tls-SigScheme-from_code">tls.SigScheme.from_code</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/types.blood#L190" target="_blank" rel="noopener" title="tls.SigScheme.from_code on GitHub">pkg/tls/types.blood ↗</a></div>

```blood sig
pub fn tls.SigScheme.from_code(code: u16) -> Option<SigScheme>
```

<div class="ref-item" id="tls-SigScheme-takes" data-of="tls.SigScheme"><a class="ref-name" href="#tls-SigScheme-takes">tls.SigScheme.takes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/types.blood#L213" target="_blank" rel="noopener" title="tls.SigScheme.takes on GitHub">pkg/tls/types.blood ↗</a></div>

```blood sig
pub fn tls.SigScheme.takes(s: SigScheme, key: PublicKey) -> bool
```

Whether a key of this kind may sign under the scheme (RFC 8446 §4.2.3): an ECDSA scheme names
its curve, `rsa_pss_rsae_*` takes an `rsaEncryption` key and `rsa_pss_pss_*` an
`id-RSASSA-PSS` one.

</div>

<div class="ref-item" id="tls-Step"><a class="ref-name" href="#tls-Step">tls.Step</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/service.blood#L114" target="_blank" rel="noopener" title="tls.Step on GitHub">pkg/tls/service.blood ↗</a></div>

```blood sig
pub enum tls.Step { NeedMore, Established { peer: PeerInfo }, ServerEstablished { peer: ServerPeer } }
```

Outcome of one `Tls.step` call during a client or server handshake.

- `NeedMore`: Send any bytes appended to `tx`, read more ciphertext into `rx`, and call `Tls.step` again.
- `Established { peer: PeerInfo }`: A client handshake finished and the peer's certificate path verified. Callers must still send any pending bytes appended to `tx` (such as the client's `Finished` flight).
- `ServerEstablished { peer: ServerPeer }`: A server handshake finished after verifying the client's `Finished` flight. Callers must still send any pending bytes appended to `tx`.

<div class="ref-item" id="tls-UpdateRequest"><a class="ref-name" href="#tls-UpdateRequest">tls.UpdateRequest</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/handshake/client.blood#L408" target="_blank" rel="noopener" title="tls.UpdateRequest on GitHub">pkg/tls/handshake/client.blood ↗</a></div>

```blood sig
pub enum tls.UpdateRequest { NotRequested, Requested }
```

RFC 8446 §4.6.3: only an initiating update can ask the peer to reciprocate.


## Services

<div class="ref-item" id="tls-awslc-Sys"><a class="ref-name" href="#tls-awslc-Sys">tls.awslc.Sys</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/awslc/sys.blood#L170" target="_blank" rel="noopener" title="tls.awslc.Sys on GitHub">pkg/tls/awslc/sys.blood ↗</a></div>

```blood sig
pub shareable extern service tls.awslc.Sys
```

Narrow `extern service` binding the exact 18 `blood_tls_*` symbols exported by `tls_shim.c`.

All operations are package-private; wire `provide { tls.awslc.Sys, tls.awslc.Live }` at an
authorized root to expose `tls.Tls`.

<div class="ref-item" id="tls-Tls"><a class="ref-name" href="#tls-Tls">tls.Tls</a><a class="ref-of" href="#of-tls-Tls">12 operations, 1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/service.blood#L137" target="_blank" rel="noopener" title="tls.Tls on GitHub">pkg/tls/service.blood ↗</a></div>

```blood sig
pub shareable service tls.Tls
```

Sans-I/O TLS engine service for client and server connections.

Implementations must never perform socket I/O or block on the network. `Tls` has no default
layer and is not part of `std.sys.Host`: callers must explicitly `provide` a backend layer at
the program or test root.

Foreign-issuer, stale, busy, or wrong-phase `Conn` handles must never touch another provider's
slot: fallible operations fail with `Error`, and `is_alive`, `peer_closed`, and `close_notify`
return `false`. `close` and `close_notify` are no-ops on stale handles, consume foreign-issuer
handles via `Conn.abandon` (leaving the owning provider's slot alive until that `provide` scope
exits and wipes it), and defer release of a busy handle owned by this provider until the active
call finishes.

<div class="ref-members" id="of-tls-Tls">

<p class="ref-sub">Operations</p>

<div class="ref-item" id="tls-Tls-accept" data-of="tls.Tls"><a class="ref-name" href="#tls-Tls-accept">tls.Tls.accept</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/service.blood#L169" target="_blank" rel="noopener" title="tls.Tls.accept on GitHub">pkg/tls/service.blood ↗</a></div>

```blood sig
fn tls.Tls.accept(server: Server, seed: [u8; 32]) -> Conn fails { Error }
```

Starts a server TLS handshake for one accepted connection using `server`, returning a linear
`Conn` in the handshaking phase.

`server` stays owned by the caller for further connections and may be closed independently
of the returned `Conn`. `seed` must come from a fresh CSPRNG for `Unaudited` outside
deterministic tests; native OS-DRBG backends ignore `seed` and use their own OS-seeded DRBG.
Fails with `Error` if `server` is stale, from another issuer, or if the backend does not
support server-side TLS.

<div class="ref-item" id="tls-Tls-close" data-of="tls.Tls"><a class="ref-name" href="#tls-Tls-close">tls.Tls.close</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/service.blood#L238" target="_blank" rel="noopener" title="tls.Tls.close on GitHub">pkg/tls/service.blood ↗</a></div>

```blood sig
fn tls.Tls.close(move c: Conn)
```

Immediately wipes and releases `c` without sending `close_notify`.

For a busy handle owned by this provider, release is deferred until the active call
finishes. For a stale handle, this is a no-op. For a foreign-issuer handle, this consumes
`c` via `Conn.abandon` and leaves the owning provider's slot alive until that `provide`
scope exits and wipes it.

<div class="ref-item" id="tls-Tls-close_notify" data-of="tls.Tls"><a class="ref-name" href="#tls-Tls-close_notify">tls.Tls.close_notify</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/service.blood#L230" target="_blank" rel="noopener" title="tls.Tls.close_notify on GitHub">pkg/tls/service.blood ↗</a></div>

```blood sig
fn tls.Tls.close_notify(move c: Conn, mut tx: std.Vec<u8>) -> bool
```

Queues a `close_notify` alert into `tx` if `c` is established and still alive, then wipes
and releases `c`. Returns `true` if and only if `close_notify` was queued.

For a busy handle owned by this provider, release is deferred until the active call
finishes and this returns `false`. For a stale handle, this leaves all slots untouched and
returns `false`. For a foreign-issuer handle, this consumes `c` via `Conn.abandon`, leaves
the owning provider's slot alive until that `provide` scope exits and wipes it, and returns
`false`.

<div class="ref-item" id="tls-Tls-close_server" data-of="tls.Tls"><a class="ref-name" href="#tls-Tls-close_server">tls.Tls.close_server</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/service.blood#L177" target="_blank" rel="noopener" title="tls.Tls.close_server on GitHub">pkg/tls/service.blood ↗</a></div>

```blood sig
fn tls.Tls.close_server(move server: Server)
```

Releases a `Server` handle and wipes its long-term private keys once no in-flight
connection still references them.

For a stale handle, this is a no-op. For a foreign-issuer handle, this consumes `server`
via `Server.abandon` and leaves the owning provider's slot alive until that `provide` scope
exits and wipes it.

<div class="ref-item" id="tls-Tls-is_alive" data-of="tls.Tls"><a class="ref-name" href="#tls-Tls-is_alive">tls.Tls.is_alive</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/service.blood#L215" target="_blank" rel="noopener" title="tls.Tls.is_alive on GitHub">pkg/tls/service.blood ↗</a></div>

```blood sig
fn tls.Tls.is_alive(c: Conn) -> bool
```

Returns `true` when `c` is established and its traffic keys have not been retired by a
fatal error. Returns `false` while handshaking, after failure, or for a foreign-issuer,
stale, or busy handle.

<div class="ref-item" id="tls-Tls-open_client" data-of="tls.Tls"><a class="ref-name" href="#tls-Tls-open_client">tls.Tls.open_client</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/service.blood#L145" target="_blank" rel="noopener" title="tls.Tls.open_client on GitHub">pkg/tls/service.blood ↗</a></div>

```blood sig
fn tls.Tls.open_client(server_name: ServerName, roots: std.sync.Shared<TrustStore>, alpn: [str], sig_schemes: [SigScheme], seed: [u8; 32], now: std.time.Timestamp) -> Conn fails { Error }
```

Starts a client TLS handshake and returns a linear `Conn` in the handshaking phase.

`roots` is borrowed for the call; providers keep a reference via `std.sync.Shared.share`.
Empty `alpn` offers no ALPN extension; empty `sig_schemes` offers the backend default.
`seed` must come from a fresh CSPRNG for `Unaudited` outside deterministic tests; native
OS-DRBG backends ignore `seed` and use their own OS-seeded DRBG. `now` is the certificate
validation timestamp.

<div class="ref-item" id="tls-Tls-open_record" data-of="tls.Tls"><a class="ref-name" href="#tls-Tls-open_record">tls.Tls.open_record</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/service.blood#L192" target="_blank" rel="noopener" title="tls.Tls.open_record on GitHub">pkg/tls/service.blood ↗</a></div>

```blood sig
fn tls.Tls.open_record(c: Conn, mut rx: std.Vec<u8>, mut plain: std.Vec<u8>, mut tx: std.Vec<u8>) -> Opened fails { Error }
```

Opens at most one TLS record from `rx` on an established `c`.

Drains consumed ciphertext from `rx`, appends decrypted application data to `plain`, and
appends any outbound reply (such as a key update) or fatal alert on failure to `tx`. `c`
stays owned by the caller to release via `close` or `close_notify` even after a failure.
Fails with `Error` if `c` is not established, failed, busy, stale, or from another issuer.

<div class="ref-item" id="tls-Tls-open_server" data-of="tls.Tls"><a class="ref-name" href="#tls-Tls-open_server">tls.Tls.open_server</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/service.blood#L159" target="_blank" rel="noopener" title="tls.Tls.open_server on GitHub">pkg/tls/service.blood ↗</a></div>

```blood sig
fn tls.Tls.open_server(move config: ServerConfig) -> Server fails { ServerConfigError, Error }
```

Validates `config` and registers a reusable, listener-owned server context, returning a
linear `Server` handle.

Consumes and wipes `config`'s private keys on failure (including when the backend is
disabled or client-only). Callers release the returned handle with `close_server`.

<div class="ref-item" id="tls-Tls-peer_closed" data-of="tls.Tls"><a class="ref-name" href="#tls-Tls-peer_closed">tls.Tls.peer_closed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/service.blood#L220" target="_blank" rel="noopener" title="tls.Tls.peer_closed on GitHub">pkg/tls/service.blood ↗</a></div>

```blood sig
fn tls.Tls.peer_closed(c: Conn) -> bool
```

Returns `true` once the peer's `close_notify` alert has been consumed on an established
`c`. Returns `false` otherwise, including for handshaking, failed, foreign-issuer, stale,
or busy handles.

<div class="ref-item" id="tls-Tls-seal_pair" data-of="tls.Tls"><a class="ref-name" href="#tls-Tls-seal_pair">tls.Tls.seal_pair</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/service.blood#L205" target="_blank" rel="noopener" title="tls.Tls.seal_pair on GitHub">pkg/tls/service.blood ↗</a></div>

```blood sig
fn tls.Tls.seal_pair(c: Conn, head: [u8], body: [u8], mut tx: std.Vec<u8>) fails { Error }
```

Seals `head` followed by `body` as application data into `tx`, growing `tx` as needed.

Validates first that `c` is an established, alive connection owned by this provider; when
`head` and `body` are both empty on such a connection, this is a no-op and appends nothing.
Fails with `Error` on handshaking, failed, busy, stale, or foreign-issuer handles, or when
the required output length overflows `u64`.

<div class="ref-item" id="tls-Tls-step" data-of="tls.Tls"><a class="ref-name" href="#tls-Tls-step">tls.Tls.step</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/service.blood#L184" target="_blank" rel="noopener" title="tls.Tls.step on GitHub">pkg/tls/service.blood ↗</a></div>

```blood sig
fn tls.Tls.step(c: Conn, mut rx: std.Vec<u8>, mut tx: std.Vec<u8>) -> Step fails { Error }
```

Advances an in-progress handshake on `c`.

Drains consumed ciphertext from `rx` and appends outbound ciphertext (including any fatal
alert on failure) to `tx`. `c` stays owned by the caller to release via `close` or
`close_notify` even when `step` fails. Fails with `Error` if `c` is already established,
failed, busy, stale, or from another issuer.

<div class="ref-item" id="tls-Tls-update_keys" data-of="tls.Tls"><a class="ref-name" href="#tls-Tls-update_keys">tls.Tls.update_keys</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/service.blood#L210" target="_blank" rel="noopener" title="tls.Tls.update_keys on GitHub">pkg/tls/service.blood ↗</a></div>

```blood sig
fn tls.Tls.update_keys(c: Conn, request: UpdateRequest, mut tx: std.Vec<u8>) fails { Error }
```

Rotates the write traffic key on an established `c`, appending a key update record to `tx`.

Fails with `Error` if `c` is not established, failed, busy, stale, or from another issuer.

<p class="ref-sub">Methods</p>

<div class="ref-item" id="tls-Tls-seal" data-of="tls.Tls"><a class="ref-name" href="#tls-Tls-seal">tls.Tls.seal</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/service.blood#L247" target="_blank" rel="noopener" title="tls.Tls.seal on GitHub">pkg/tls/service.blood ↗</a></div>

```blood sig
pub fn tls.Tls.seal(c: Conn, plain: [u8], mut tx: Vec<u8>) needs { Tls } fails { Error }
```

Seals `plain` as application data into `tx`, growing `tx` as needed.

Delegates to `Tls.seal_pair` with an empty `body`: an empty `plain` is a no-op once `c` is
validated as an established, alive connection, and handshaking, failed, busy, stale, or
foreign-issuer handles fail with `Error`.

</div>


## Layers

<div class="ref-item" id="tls-awslc-Live"><a class="ref-name" href="#tls-awslc-Live">tls.awslc.Live</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/awslc/live.blood#L1417" target="_blank" rel="noopener" title="tls.awslc.Live on GitHub">pkg/tls/awslc/live.blood ↗</a></div>

```blood sig
pub layer tls.awslc.Live: tls.Tls needs { Sys }
```

AWS-LC TLS 1.3 client and server `tls.Tls` layer backed by `Sys` (`tls_shim.c`).

Wire at an authorized root as `provide { tls.awslc.Sys, tls.awslc.Live }` after opting into
`allow_ffi: true` (trusted native code running with host process privileges). There is no
default layer and no silent fallback to `tls.Unaudited` or plaintext.

Each `provide` scope binds a fresh `tls.Conn.Issuer` and owns opaque connection and server
handles in mutex-guarded `std.SlotMap`s released across every `Sys` call (no config-file or
default CA path loading). Remaining connections, servers, and the provider context are freed on
scope exit.

`open_client` and `accept` ignore `seed` because AWS-LC uses its own OS-seeded DRBG and does
not obey a mocked `std.sys.Random`. Only TLS 1.3 is negotiated; client certificate names are
checked against SAN entries only (no CN fallback, no SNI for IP literals), and `TrustStore`
deny-set entries are checked against every certificate in the verified chain before emitting
client `Finished`. Server contexts validate `ServerConfig` via `ServerConfig.validate`, own
one `SSL_CTX` per `tls.Server` (refcounted across accepted connections so `close_server` leaves
live connections intact), wipe `ServerConfig` on every exit path, and send no session tickets.
Unlike `tls.Unaudited`, AEAD keys are not rotated automatically at `2^23` records.

<div class="ref-item" id="tls-Disabled"><a class="ref-name" href="#tls-Disabled">tls.Disabled</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/service.blood#L257" target="_blank" rel="noopener" title="tls.Disabled on GitHub">pkg/tls/service.blood ↗</a></div>

```blood sig
pub layer tls.Disabled: Tls
```

Fail-closed `Tls` layer for cleartext-only and local-only programs and tests.

Requires no host capabilities and links no FFI. Every fallible operation fails with
`Error.Disabled` (wiping `config` in `open_server`), `is_alive` and `peer_closed` return
`false`, and `close_notify`, `close`, and `close_server` abandon any foreign handle without
queuing bytes.

<div class="ref-item" id="tls-Unaudited"><a class="ref-name" href="#tls-Unaudited">tls.Unaudited</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/unaudited.blood#L740" target="_blank" rel="noopener" title="tls.Unaudited on GitHub">pkg/tls/unaudited.blood ↗</a></div>

```blood sig
pub layer tls.Unaudited: Tls
```

Unaudited pure-Blood TLS 1.3 `Tls` layer. Do not use in production.

Opt-in backend for development, tests, and `wasm32`, requiring no host capabilities. Each
`provide { tls.Unaudited }` scope creates an isolated `UnauditedStore` (a mutex-guarded
`std.SlotMap` with a fresh non-zero `Conn.Issuer` for slot and generation tracking) and stores
each live `TlsHandshake` or `Session` in a keyed `std.hot` shared box so `std.SlotMap` holds
only handle metadata. Entries are checked out across TLS operations with the mutex unlocked, and
are aborted and volatile-zeroed via `std.hot.box_retire_wipe` on failure, close, and scope exit.
Handles from another `provide` scope or provider are rejected without touching this scope's
slots. Live connections share the process-wide `std.hot` table cap (65536 slots on native, 1024
on freestanding `wasm32`, minus reserved slot 0).


## Functions

<div class="ref-item" id="tls-aes_gcm_open"><a class="ref-name" href="#tls-aes_gcm_open">tls.aes_gcm_open</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/aes_gcm.blood#L24" target="_blank" rel="noopener" title="tls.aes_gcm_open on GitHub">pkg/tls/aes_gcm.blood ↗</a></div>

```blood sig
pub fn tls.aes_gcm_open(key: [u8], nonce: [u8; 12], aad: [u8], sealed: [u8], mut out: std.bytes.Bytes) fails { BadTag }
```

AES-GCM (NIST SP 800-38D) open under a one-shot 16- or 32-byte key (delegates to
`std.crypto.aes_gcm_open`, bounded by `AEAD_MAX_SEALED`).

<div class="ref-item" id="tls-aes_gcm_seal"><a class="ref-name" href="#tls-aes_gcm_seal">tls.aes_gcm_seal</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/aes_gcm.blood#L12" target="_blank" rel="noopener" title="tls.aes_gcm_seal on GitHub">pkg/tls/aes_gcm.blood ↗</a></div>

```blood sig
pub fn tls.aes_gcm_seal(key: [u8], nonce: [u8; 12], aad: [u8], plain: [u8], mut out: std.bytes.Bytes)
```

AES-GCM (NIST SP 800-38D) seal under a one-shot 16- or 32-byte key (delegates to
`std.crypto.aes_gcm_seal`, bounded by `GCM_MAX_LEN`).

<div class="ref-item" id="tls-array32"><a class="ref-name" href="#tls-array32">tls.array32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/bytes.blood#L50" target="_blank" rel="noopener" title="tls.array32 on GitHub">pkg/tls/bytes.blood ↗</a></div>

```blood sig
pub fn tls.array32(src: [u8]) -> [u8; 32] requires src.len == 32
```

<div class="ref-item" id="tls-cert_ca_p256"><a class="ref-name" href="#tls-cert_ca_p256">tls.cert_ca_p256</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/x509/write.blood#L319" target="_blank" rel="noopener" title="tls.cert_ca_p256 on GitHub">pkg/tls/x509/write.blood ↗</a></div>

```blood sig
pub fn tls.cert_ca_p256(move authority: CertAuthority) -> Vec<u8> fails { CertWriteError }
```

Issue a self-signed P-256 CA with SKI, critical CA constraints and keyCertSign usage. Serials
must be unique within this issuer; the internal key copy is wiped on every return path.

<div class="ref-item" id="tls-cert_client_leaf_p256"><a class="ref-name" href="#tls-cert_client_leaf_p256">tls.cert_client_leaf_p256</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/x509/write.blood#L354" target="_blank" rel="noopener" title="tls.cert_client_leaf_p256 on GitHub">pkg/tls/x509/write.blood ↗</a></div>

```blood sig
pub fn tls.cert_client_leaf_p256(uri: str, validity: CertValidity, ca_der: [u8], ca_key: [u8; 32], leaf_key: [u8; 32], serial: [u8; 16]) -> Vec<u8> fails { CertWriteError }
```

Issue a clientAuth leaf with an empty subject and one critical URI SAN (RFC 5280 §4.2.1.6).
The issuer must permit clientAuth. The URI must be absolute, ASCII, at most 65536 bytes and
have a nonempty scheme-specific part. Raw spaces, controls and malformed percent escapes are
invalid. The writer preserves the original bytes or fails with `CertWriteError.BadUri`.

<div class="ref-item" id="tls-cert_leaf_p256"><a class="ref-name" href="#tls-cert_leaf_p256">tls.cert_leaf_p256</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/x509/write.blood#L345" target="_blank" rel="noopener" title="tls.cert_leaf_p256 on GitHub">pkg/tls/x509/write.blood ↗</a></div>

```blood sig
pub fn tls.cert_leaf_p256(host: str, validity: CertValidity, ca_der: [u8], ca_key: [u8; 32], leaf_key: [u8; 32], serial: [u8; 16]) -> Vec<u8> fails { CertWriteError }
```

Issue a server leaf whose issuer and signature come from `ca_der`/`ca_key`. Its subject is
empty and its one critical SAN is the normalized DNS name or binary IP literal from `host`.
The CA must pass strict peer parsing and permit certificate signing for serverAuth.

<div class="ref-item" id="tls-cert_pem"><a class="ref-name" href="#tls-cert_pem">tls.cert_pem</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/x509/write.blood#L444" target="_blank" rel="noopener" title="tls.cert_pem on GitHub">pkg/tls/x509/write.blood ↗</a></div>

```blood sig
pub fn tls.cert_pem(der: [u8]) -> Vec<u8>
```

<div class="ref-item" id="tls-cfg_chain_pem"><a class="ref-name" href="#tls-cfg_chain_pem">tls.cfg_chain_pem</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/server_config.blood#L46" target="_blank" rel="noopener" title="tls.cfg_chain_pem on GitHub">pkg/tls/server_config.blood ↗</a></div>

```blood sig
pub fn tls.cfg_chain_pem(pem: [u8]) -> Vec<Vec<u8>> fails { ServerConfigError }
```

Every nonblank line outside a block belongs to its boundary; unlike trust-store loading, an
unknown label or broken certificate is never skipped.

<div class="ref-item" id="tls-cfg_validate_chain"><a class="ref-name" href="#tls-cfg_validate_chain">tls.cfg_validate_chain</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/server_config.blood#L442" target="_blank" rel="noopener" title="tls.cfg_validate_chain on GitHub">pkg/tls/server_config.blood ↗</a></div>

```blood sig
pub fn tls.cfg_validate_chain(chain: Vec<Vec<u8>>) fails { ServerConfigError }
```

Checks a leaf-first chain's grammar, links and encoded flight size.

<div class="ref-item" id="tls-der_bits"><a class="ref-name" href="#tls-der_bits">tls.der_bits</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/der.blood#L249" target="_blank" rel="noopener" title="tls.der_bits on GitHub">pkg/tls/der.blood ↗</a></div>

```blood sig
pub fn tls.der_bits(src: [u8], item: DerItem) -> DerBits fails { BadDer }
```

BIT STRING (§8.6, §11.2). Refused: empty contents, an unused count over 7, a count other than
0 with no bytes, and unused bits that are not zero.

<div class="ref-item" id="tls-der_bool"><a class="ref-name" href="#tls-der_bool">tls.der_bool</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/der.blood#L196" target="_blank" rel="noopener" title="tls.der_bool on GitHub">pkg/tls/der.blood ↗</a></div>

```blood sig
pub fn tls.der_bool(src: [u8], item: DerItem) -> bool fails { BadDer }
```

BOOLEAN (§11.1): one octet, 0xff for true and 0x00 for false, nothing else.

<div class="ref-item" id="tls-der_context"><a class="ref-name" href="#tls-der_context">tls.der_context</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/der.blood#L60" target="_blank" rel="noopener" title="tls.der_context on GitHub">pkg/tls/der.blood ↗</a></div>

```blood sig
pub fn tls.der_context(n: u8, constructed: bool) -> u8 requires n <= 30
```

The identifier octet of context tag `[n]` (X.690 §8.14): constructed for an EXPLICIT tag and
for an IMPLICIT one over a constructed type.

<div class="ref-item" id="tls-der_int"><a class="ref-name" href="#tls-der_int">tls.der_int</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/der.blood#L210" target="_blank" rel="noopener" title="tls.der_int on GitHub">pkg/tls/der.blood ↗</a></div>

```blood sig
pub fn tls.der_int(src: [u8], item: DerItem) -> std.bytes.Span fails { BadDer }
```

Canonical two's-complement INTEGER (§8.3), negative values permitted (for legacy trust
anchor serial numbers, RFC 5280 §4.1.2.2 note). Refused: empty contents, and a leading 0x00
or 0xff byte that the next byte's sign bit already carries (§8.3.2).

<div class="ref-item" id="tls-der_null"><a class="ref-name" href="#tls-der_null">tls.der_null</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/der.blood#L283" target="_blank" rel="noopener" title="tls.der_null on GitHub">pkg/tls/der.blood ↗</a></div>

```blood sig
pub fn tls.der_null(src: [u8], item: DerItem) fails { BadDer }
```

NULL (§8.8): no contents.

<div class="ref-item" id="tls-der_oid"><a class="ref-name" href="#tls-der_oid">tls.der_oid</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/der.blood#L267" target="_blank" rel="noopener" title="tls.der_oid on GitHub">pkg/tls/der.blood ↗</a></div>

```blood sig
pub fn tls.der_oid(src: [u8], item: DerItem) -> std.bytes.Span fails { BadDer }
```

OBJECT IDENTIFIER (§8.19), answered as its contents, which is how one OID is compared with
another. Refused: empty contents, contents over `DER_MAX_OID_LEN`, a subidentifier with a
leading 0x80, and a last octet with its continuation bit set.

<div class="ref-item" id="tls-der_time"><a class="ref-name" href="#tls-der_time">tls.der_time</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/der.blood#L294" target="_blank" rel="noopener" title="tls.der_time on GitHub">pkg/tls/der.blood ↗</a></div>

```blood sig
pub fn tls.der_time(src: [u8], item: DerItem) -> i64 fails { BadDer }
```

UTCTime or GeneralizedTime as RFC 5280 §4.1.2.5 writes them, in Unix seconds, told apart by
`item.tag`: exactly `YYMMDDHHMMSSZ` under `DER_UTC_TIME` (13 bytes; YY >= 50 is 19YY, else
20YY) or `YYYYMMDDHHMMSSZ` under `DER_GENERALIZED_TIME` (15 bytes). Refused: any other
identifier, any other length, a missing `Z`, an offset, a fraction, a non-digit, and a field
out of range (month 1..=12, day within the month with leap years by the Gregorian rule, hour
under 24, minute and second under 60).

<div class="ref-item" id="tls-der_u64"><a class="ref-name" href="#tls-der_u64">tls.der_u64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/der.blood#L237" target="_blank" rel="noopener" title="tls.der_u64 on GitHub">pkg/tls/der.blood ↗</a></div>

```blood sig
pub fn tls.der_u64(src: [u8], item: DerItem) -> u64 fails { BadDer }
```

`der_uint` for a value that must fit 64 bits.

<div class="ref-item" id="tls-der_uint"><a class="ref-name" href="#tls-der_uint">tls.der_uint</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/der.blood#L225" target="_blank" rel="noopener" title="tls.der_uint on GitHub">pkg/tls/der.blood ↗</a></div>

```blood sig
pub fn tls.der_uint(src: [u8], item: DerItem) -> std.bytes.Span fails { BadDer }
```

INTEGER (§8.3) that must not be negative, as every peer certificate integer must be. Refused: empty
contents, a set top bit (negative), and a leading 0x00 the value does not need. Answers the
magnitude with the sign octet dropped; zero is its one 0x00.

<div class="ref-item" id="tls-derive_secret"><a class="ref-name" href="#tls-derive_secret">tls.derive_secret</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/hkdf.blood#L79" target="_blank" rel="noopener" title="tls.derive_secret on GitHub">pkg/tls/hkdf.blood ↗</a></div>

```blood sig
pub fn tls.derive_secret(alg: HashAlg, secret: [u8], label: str, transcript_hash: [u8], mut out: [u8]) requires transcript_hash.len == alg.len() && out.len == alg.len()
```

Derive-Secret(Secret, Label, Messages) (RFC 8446 §7.1) with Transcript-Hash(Messages) already
taken: HKDF-Expand-Label(Secret, Label, transcript_hash, Hash.length).

<div class="ref-item" id="tls-dns_name_matches"><a class="ref-name" href="#tls-dns_name_matches">tls.dns_name_matches</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/x509/name.blood#L683" target="_blank" rel="noopener" title="tls.dns_name_matches on GitHub">pkg/tls/x509/name.blood ↗</a></div>

```blood sig
pub fn tls.dns_name_matches(pattern: [u8], host: [u8]) -> bool
```

Whether the dNSName `pattern` from a certificate covers the lowercase host `host` (RFC 9525
§6.3). Compared without regard to ASCII case. `*` is honoured only as the whole leftmost
label, where it stands for exactly one label, which is not empty: `*.example.test` covers
`x.example.test`, never `example.test` or `x.y.example.test`. A pattern with `*` anywhere else
(including inside an A-label such as `xn--*.example.test`), with fewer than two labels after
`*.` (`*.test`), or with an empty label (a trailing dot is one), covers nothing. A numeric IPv4
spelling is never a DNS reference, even when it matches a wildcard's suffix.

<div class="ref-item" id="tls-ec_point_valid"><a class="ref-name" href="#tls-ec_point_valid">tls.ec_point_valid</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/ecdsa.blood#L33" target="_blank" rel="noopener" title="tls.ec_point_valid on GitHub">pkg/tls/ecdsa.blood ↗</a></div>

```blood sig
pub fn tls.ec_point_valid(curve: Curve, point: [u8]) -> bool
```

Whether `point` is the uncompressed encoding 0x04 || X || Y (SEC 1 §2.3.3) of a point on
`curve`: the right length, X and Y below the field prime, and y^2 = x^3 - 3x + b. A
compressed or hybrid encoding and the point at infinity are not.

<div class="ref-item" id="tls-ecdsa_p256_sign"><a class="ref-name" href="#tls-ecdsa_p256_sign">tls.ecdsa_p256_sign</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/sign.blood#L116" target="_blank" rel="noopener" title="tls.ecdsa_p256_sign on GitHub">pkg/tls/sign.blood ↗</a></div>

```blood sig
pub fn tls.ecdsa_p256_sign(d: [u8; 32], digest: [u8]) -> Vec<u8>
```

Signs `digest` with P-256 private scalar `d`, returning strict DER. The nonce is RFC 6979.
Computes r = (kG)x mod n and s by Montgomery-multiplying k^-1*R mod n with the ordinary
numerator (e + rd) mod n; every temporary scalar and coordinate is wiped. A zero r or s follows
RFC 6979's retry update.

<div class="ref-item" id="tls-ecdsa_p384_sign"><a class="ref-name" href="#tls-ecdsa_p384_sign">tls.ecdsa_p384_sign</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/sign.blood#L180" target="_blank" rel="noopener" title="tls.ecdsa_p384_sign on GitHub">pkg/tls/sign.blood ↗</a></div>

```blood sig
pub fn tls.ecdsa_p384_sign(d: [u8; 48], digest: [u8]) -> Vec<u8>
```

Signs `digest` with P-384 private scalar `d`, returning strict DER. The nonce is RFC 6979
using the hash matching `digest.len` (SHA-384 for 48 B, SHA-512 for 64 B, SHA-256 otherwise).
Computes r = (kG)x mod n and s by Montgomery-multiplying k^-1*R mod n with the ordinary
numerator (e + rd) mod n; every temporary scalar and coordinate is wiped.

<div class="ref-item" id="tls-ecdsa_verify"><a class="ref-name" href="#tls-ecdsa_verify">tls.ecdsa_verify</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/ecdsa.blood#L44" target="_blank" rel="noopener" title="tls.ecdsa_verify on GitHub">pkg/tls/ecdsa.blood ↗</a></div>

```blood sig
pub fn tls.ecdsa_verify(curve: Curve, point: [u8], digest: [u8], sig: [u8]) fails { BadSignature }
```

ECDSA verification (FIPS 186-5 §6.4.2) of `sig` over a message whose hash is `digest`, under
the uncompressed public key `point`. `digest` may be any length: its leftmost
`curve.len()` bytes are the integer e (§6.4.2 step 3). `sig` is the DER
`Ecdsa-Sig-Value ::= SEQUENCE { r INTEGER, s INTEGER }` (RFC 3279 §2.2.3), read with
`DerReader`, so a non-minimal length, a padded or negative integer and trailing bytes are
refused, and r and s must each lie in [1, n-1]. A `point` that `ec_point_valid` refuses
fails too.

<div class="ref-item" id="tls-handshake_ready"><a class="ref-name" href="#tls-handshake_ready">tls.handshake_ready</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/record.blood#L374" target="_blank" rel="noopener" title="tls.handshake_ready on GitHub">pkg/tls/record.blood ↗</a></div>

```blood sig
pub fn tls.handshake_ready(inbox: [u8]) -> Option<u64> fails { RuleBroken }
```

The length, its 4-byte header included, of the handshake message at the front of `inbox`
(§4: type, then a 24-bit length), or `None` until it has all arrived. `inbox` is the
handshake content of the records so far, in order: a message may span records and a record
may hold several (§5.1). A length over `HANDSHAKE_MAX_LEN` is refused as soon as the header
is there: `ChainTooLarge` for a Certificate (type 11), `Decode` for anything else.

<div class="ref-item" id="tls-hash_into"><a class="ref-name" href="#tls-hash_into">tls.hash_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/sha2.blood#L119" target="_blank" rel="noopener" title="tls.hash_into on GitHub">pkg/tls/sha2.blood ↗</a></div>

```blood sig
pub fn tls.hash_into(alg: HashAlg, data: [u8], mut out: [u8]) requires out.len == alg.len()
```

The digest of `data` under `alg`, in one call, padded in place before wiping stack state.

<div class="ref-item" id="tls-hkdf_expand"><a class="ref-name" href="#tls-hkdf_expand">tls.hkdf_expand</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/hkdf.blood#L28" target="_blank" rel="noopener" title="tls.hkdf_expand on GitHub">pkg/tls/hkdf.blood ↗</a></div>

```blood sig
pub fn tls.hkdf_expand(alg: HashAlg, prk: [u8], info: [u8], mut okm: [u8]) requires okm.len <= 255 * alg.len()
```

HKDF-Expand (RFC 5869 §2.3): fills `okm`, whose length is L, with
T(1) || T(2) || .., T(i) = HMAC-Hash(PRK, T(i-1) || info || i)
(delegates to `std.crypto.hkdf_sha*_expand_into`).

<div class="ref-item" id="tls-hkdf_expand_label"><a class="ref-name" href="#tls-hkdf_expand_label">tls.hkdf_expand_label</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/hkdf.blood#L60" target="_blank" rel="noopener" title="tls.hkdf_expand_label on GitHub">pkg/tls/hkdf.blood ↗</a></div>

```blood sig
pub fn tls.hkdf_expand_label(alg: HashAlg, secret: [u8], label: str, context: [u8], mut out: [u8]) requires label.len >= 1 && label.len <= 249 && context.len <= 255 && out.len <= 255 * alg.len()
```

HKDF-Expand-Label(Secret, Label, Context, Length) (RFC 8446 §7.1), Length being `out.len`:
HKDF-Expand(Secret, HkdfLabel, Length) with
HkdfLabel = uint16 Length || opaque<7..255> "tls13 " + Label || opaque<0..255> Context,
each opaque led by its one-byte length. `label` is written without the `tls13 ` prefix.
Uses a 128-byte inline stack buffer when `info_len <= 128` and a 514-byte cold fallback
otherwise, with zero heap or arena allocations so `Session.seal` can rotate keys in budget.

<div class="ref-item" id="tls-hkdf_extract"><a class="ref-name" href="#tls-hkdf_extract">tls.hkdf_extract</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/hkdf.blood#L12" target="_blank" rel="noopener" title="tls.hkdf_extract on GitHub">pkg/tls/hkdf.blood ↗</a></div>

```blood sig
pub fn tls.hkdf_extract(alg: HashAlg, salt: [u8], ikm: [u8], mut prk: [u8]) requires prk.len == alg.len()
```

HKDF-Extract (RFC 5869 §2.2): PRK = HMAC-Hash(salt, IKM). An empty `salt` stands for
`alg.len()` zero bytes (delegates to `std.crypto.hkdf_sha*_extract_into`).

<div class="ref-item" id="tls-hmac_into"><a class="ref-name" href="#tls-hmac_into">tls.hmac_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/sha2.blood#L241" target="_blank" rel="noopener" title="tls.hmac_into on GitHub">pkg/tls/sha2.blood ↗</a></div>

```blood sig
pub fn tls.hmac_into(alg: HashAlg, key: [u8], data: [u8], mut out: [u8]) requires out.len == alg.len()
```

HMAC-`alg`(key, data), in one call (delegating to `std.crypto.hmac_sha*_into`).

<div class="ref-item" id="tls-looks_like_ipv4"><a class="ref-name" href="#tls-looks_like_ipv4">tls.looks_like_ipv4</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/x509/name.blood#L566" target="_blank" rel="noopener" title="tls.looks_like_ipv4 on GitHub">pkg/tls/x509/name.blood ↗</a></div>

```blood sig
pub fn tls.looks_like_ipv4(host: [u8]) -> bool
```

Whether `host` has the shape of IPv4 numbers-and-dots notation: one to four nonempty
components, with at most one trailing dot. Each component is decimal digits or `0x`/`0X`
followed by hex digits, possibly none (some resolvers read bare `0x` as zero). Includes
canonical quads and out-of-range numbers; this classifies ambiguous names, not valid addresses.

<div class="ref-item" id="tls-p256_pkcs8"><a class="ref-name" href="#tls-p256_pkcs8">tls.p256_pkcs8</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/x509/write.blood#L406" target="_blank" rel="noopener" title="tls.p256_pkcs8 on GitHub">pkg/tls/x509/write.blood ↗</a></div>

```blood sig
pub fn tls.p256_pkcs8(key: [u8; 32]) -> Vec<u8> fails { CertWriteError }
```

Unencrypted RFC 5958 PrivateKeyInfo for a P-256 scalar, including its RFC 5915 public key.
The fixed 138-byte layout is written into one allocation so no intermediate holds the scalar.

<div class="ref-item" id="tls-p256_pkcs8_pem"><a class="ref-name" href="#tls-p256_pkcs8_pem">tls.p256_pkcs8_pem</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/x509/write.blood#L446" target="_blank" rel="noopener" title="tls.p256_pkcs8_pem on GitHub">pkg/tls/x509/write.blood ↗</a></div>

```blood sig
pub fn tls.p256_pkcs8_pem(key: [u8; 32]) -> Vec<u8> fails { CertWriteError }
```

<div class="ref-item" id="tls-p256_public"><a class="ref-name" href="#tls-p256_public">tls.p256_public</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/ecdsa.blood#L89" target="_blank" rel="noopener" title="tls.p256_public on GitHub">pkg/tls/ecdsa.blood ↗</a></div>

```blood sig
pub fn tls.p256_public(d: [u8; 32], mut out: std.bytes.Bytes)
```

Appends the 65-byte uncompressed public point d·G for a `d` that `p256_scalar_valid` accepts.

<div class="ref-item" id="tls-p256_public_into"><a class="ref-name" href="#tls-p256_public_into">tls.p256_public_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/ecdsa.blood#L74" target="_blank" rel="noopener" title="tls.p256_public_into on GitHub">pkg/tls/ecdsa.blood ↗</a></div>

```blood sig
pub fn tls.p256_public_into(d: [u8; 32], mut out: [u8]) requires out.len == 65
```

Writes the 65-byte uncompressed public point d·G into `out` for a `d` that
`p256_scalar_valid` accepts.

<div class="ref-item" id="tls-p256_scalar_valid"><a class="ref-name" href="#tls-p256_scalar_valid">tls.p256_scalar_valid</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/ecdsa.blood#L55" target="_blank" rel="noopener" title="tls.p256_scalar_valid on GitHub">pkg/tls/ecdsa.blood ↗</a></div>

```blood sig
pub fn tls.p256_scalar_valid(d: [u8; 32]) -> bool
```

Whether `d` is a P-256 private scalar: 1 <= d < n. The handshake draws 32 bytes and draws
again on false, which happens once in 2^32. The scalar is read into a number that is wiped
before the answer is returned.

<div class="ref-item" id="tls-p256_shared"><a class="ref-name" href="#tls-p256_shared">tls.p256_shared</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/ecdsa.blood#L149" target="_blank" rel="noopener" title="tls.p256_shared on GitHub">pkg/tls/ecdsa.blood ↗</a></div>

```blood sig
pub fn tls.p256_shared(d: [u8; 32], peer: [u8]) -> Secret32 fails { BadKeyShare }
```

Computes ECDH (SEC 1 §3.3.1; RFC 8446 §7.4.2), the x-coordinate of d·Q, and returns it.
Handshake paths call `p256_shared_into` directly to write into a caller-owned slot without
returning a `Secret32` through `fails`. `peer` is an uncompressed point (`0x04`, then X and Y).
Check `d` with `p256_scalar_valid` first: an invalid one can trap.

<div class="ref-item" id="tls-p384_public"><a class="ref-name" href="#tls-p384_public">tls.p384_public</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/ecdsa.blood#L114" target="_blank" rel="noopener" title="tls.p384_public on GitHub">pkg/tls/ecdsa.blood ↗</a></div>

```blood sig
pub fn tls.p384_public(d: [u8; 48], mut out: std.bytes.Bytes)
```

Appends the 97-byte uncompressed public point d·G for a `d` that `p384_scalar_valid` accepts.

<div class="ref-item" id="tls-p384_public_into"><a class="ref-name" href="#tls-p384_public_into">tls.p384_public_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/ecdsa.blood#L97" target="_blank" rel="noopener" title="tls.p384_public_into on GitHub">pkg/tls/ecdsa.blood ↗</a></div>

```blood sig
pub fn tls.p384_public_into(d: [u8; 48], mut out: [u8]) requires out.len == 97
```

Writes the 97-byte uncompressed public point d·G into `out` for a `d` that
`p384_scalar_valid` accepts.

<div class="ref-item" id="tls-p384_scalar_valid"><a class="ref-name" href="#tls-p384_scalar_valid">tls.p384_scalar_valid</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/ecdsa.blood#L64" target="_blank" rel="noopener" title="tls.p384_scalar_valid on GitHub">pkg/tls/ecdsa.blood ↗</a></div>

```blood sig
pub fn tls.p384_scalar_valid(d: [u8; 48]) -> bool
```

Whether `d` is a P-384 private scalar: 1 <= d < n.

<div class="ref-item" id="tls-p384_shared"><a class="ref-name" href="#tls-p384_shared">tls.p384_shared</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/ecdsa.blood#L190" target="_blank" rel="noopener" title="tls.p384_shared on GitHub">pkg/tls/ecdsa.blood ↗</a></div>

```blood sig
pub fn tls.p384_shared(d: [u8; 48], peer: [u8]) -> Secret48 fails { BadKeyShare }
```

Computes ECDH (SEC 1 §3.3.1; RFC 8446 §7.4.2) on P-384 for a `d` accepted by
`p384_scalar_valid` (traps otherwise), the x-coordinate of d·Q, and returns it. Callers with a
reusable slot may call `p384_shared_into` directly without returning a `Secret48` through
`fails`.

<div class="ref-item" id="tls-p384_shared_into"><a class="ref-name" href="#tls-p384_shared_into">tls.p384_shared_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/ecdsa.blood#L166" target="_blank" rel="noopener" title="tls.p384_shared_into on GitHub">pkg/tls/ecdsa.blood ↗</a></div>

```blood sig
pub fn tls.p384_shared_into(d: [u8; 48], peer: [u8], mut out: Secret48) fails { BadKeyShare }
```

ECDH (SEC 1 §3.3.1; RFC 8446 §7.4.2) on P-384 for a `d` accepted by `p384_scalar_valid`
(traps otherwise): the x-coordinate of d·Q written directly into `out`. `peer` is refused
unless `ec_point_valid(Curve.P384, peer)` (RFC 8446 §4.2.8.2), wiping `out` on error. The
product's coordinates and the bytes of x are wiped once the secret holds them.

<div class="ref-item" id="tls-push_plain_record"><a class="ref-name" href="#tls-push_plain_record">tls.push_plain_record</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/record.blood#L348" target="_blank" rel="noopener" title="tls.push_plain_record on GitHub">pkg/tls/record.blood ↗</a></div>

```blood sig
pub fn tls.push_plain_record(kind: RecordKind, version: u16, body: [u8], mut out: std.bytes.Bytes) requires body.len >= 1
```

Appends `body` as unprotected records of type `kind` (§5.1), a new record every
`RECORD_MAX_PLAIN` bytes, each with legacy_record_version `version`: 0x0301 for the first
ClientHello, which is what middleboxes expect, and 0x0303 for everything else.

<div class="ref-item" id="tls-record_frame"><a class="ref-name" href="#tls-record_frame">tls.record_frame</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/record.blood#L51" target="_blank" rel="noopener" title="tls.record_frame on GitHub">pkg/tls/record.blood ↗</a></div>

```blood sig
pub fn tls.record_frame(rx: [u8]) -> Frame fails { RuleBroken }
```

Reads the record header at the front of `rx` (§5.1) and says whether its body has arrived.
The header is judged as soon as its five bytes are there, before the body: `BadRecord` for
a content type that is not 20..=23, and for a change_cipher_spec, alert or handshake record
of length 0; `RecordOverflow` for a length over `RECORD_MAX_CIPHER` on an application_data
record or over `RECORD_MAX_PLAIN` on any other. legacy_record_version is ignored, as §5.1
requires.

<div class="ref-item" id="tls-rsa_key_ok"><a class="ref-name" href="#tls-rsa_key_ok">tls.rsa_key_ok</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/rsa.blood#L24" target="_blank" rel="noopener" title="tls.rsa_key_ok on GitHub">pkg/tls/rsa.blood ↗</a></div>

```blood sig
pub fn tls.rsa_key_ok(n: [u8], e: [u8]) -> bool
```

Whether (n, e) is a peer key this package verifies with: both without a leading zero byte, `n`
odd and `RSA_MIN_BITS..=RSA_MAX_BITS` bits, `e` odd and 65537 <= e < 2^33. The bounds are
what keeps a hostile certificate from buying seconds of CPU (CVE-2023-29409).

<div class="ref-item" id="tls-rsa_modpow"><a class="ref-name" href="#tls-rsa_modpow">tls.rsa_modpow</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/rsa.blood#L202" target="_blank" rel="noopener" title="tls.rsa_modpow on GitHub">pkg/tls/rsa.blood ↗</a></div>

```blood sig
pub fn tls.rsa_modpow(base: [u8], e: [u8], n: [u8], mut out: std.bytes.Bytes) requires base.len == n.len
```

Appends base^e mod n as `n.len` big-endian bytes, for a key `rsa_key_ok` accepts and a
`base` of `n.len` bytes below `n`. Variable-time in `base` (public-key operations only);
signing paths validating unverified output use `rsa_ct_pub_modpow_into` instead.

<div class="ref-item" id="tls-rsa_pkcs1_verify"><a class="ref-name" href="#tls-rsa_pkcs1_verify">tls.rsa_pkcs1_verify</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/rsa.blood#L216" target="_blank" rel="noopener" title="tls.rsa_pkcs1_verify on GitHub">pkg/tls/rsa.blood ↗</a></div>

```blood sig
pub fn tls.rsa_pkcs1_verify(n: [u8], e: [u8], hash: HashAlg, digest: [u8], sig: [u8]) fails { BadSignature } requires digest.len == hash.len()
```

RSASSA-PKCS1-v1_5 verification (RFC 8017 §8.2.2) of `sig` over a message whose `hash` digest
is `digest`. The expected encoding EM = 0x00 0x01 FF..FF 0x00 DigestInfo (§9.2) is built and
compared whole; the decrypted block is never parsed, so no padding variant is accepted
(Bleichenbacher 2006). Refused: a key `rsa_key_ok` refuses, a `sig` whose length is not
`n.len`, and a `sig` not below `n`.

<div class="ref-item" id="tls-rsa_private_valid"><a class="ref-name" href="#tls-rsa_private_valid">tls.rsa_private_valid</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/rsa_sign.blood#L558" target="_blank" rel="noopener" title="tls.rsa_private_valid on GitHub">pkg/tls/rsa_sign.blood ↗</a></div>

```blood sig
pub fn tls.rsa_private_valid(n: [u8], e: [u8], d: [u8], p: [u8], q: [u8], dp: [u8], dq: [u8], q_inv: [u8]) -> bool
```

Validates every RSA private component and CRT relation on load.

<div class="ref-item" id="tls-rsa_pss_salt"><a class="ref-name" href="#tls-rsa_pss_salt">tls.rsa_pss_salt</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/rsa_sign.blood#L958" target="_blank" rel="noopener" title="tls.rsa_pss_salt on GitHub">pkg/tls/rsa_sign.blood ↗</a></div>

```blood sig
pub fn tls.rsa_pss_salt(seed: [u8; 32], hash: HashAlg, digest: [u8]) -> Vec<u8>
```

Deterministic PSS salt derived from the handshake seed and digest.

<div class="ref-item" id="tls-rsa_pss_sign"><a class="ref-name" href="#tls-rsa_pss_sign">tls.rsa_pss_sign</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/rsa_sign.blood#L1025" target="_blank" rel="noopener" title="tls.rsa_pss_sign on GitHub">pkg/tls/rsa_sign.blood ↗</a></div>

```blood sig
pub fn tls.rsa_pss_sign(key: ServerKey, hash: HashAlg, digest: [u8], salt: [u8]) -> Vec<u8> fails { BadSignature } requires digest.len == hash.len() && salt.len == hash.len()
```

RSASSA-PSS-SIGN (RFC 8017 §8.1.1) with explicit deterministic salt; the CRT blinding seed is
a SHA-256 digest of the private key, `salt` and `digest`.

<div class="ref-item" id="tls-rsa_pss_sign_message"><a class="ref-name" href="#tls-rsa_pss_sign_message">tls.rsa_pss_sign_message</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/rsa_sign.blood#L1051" target="_blank" rel="noopener" title="tls.rsa_pss_sign_message on GitHub">pkg/tls/rsa_sign.blood ↗</a></div>

```blood sig
pub fn tls.rsa_pss_sign_message(key: ServerKey, hash: HashAlg, msg: [u8], seed: [u8; 32]) -> Vec<u8> fails { BadSignature }
```

Hashes `msg` with `hash` and signs it with a seed-derived deterministic PSS salt.

<div class="ref-item" id="tls-rsa_pss_verify"><a class="ref-name" href="#tls-rsa_pss_verify">tls.rsa_pss_verify</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/rsa.blood#L243" target="_blank" rel="noopener" title="tls.rsa_pss_verify on GitHub">pkg/tls/rsa.blood ↗</a></div>

```blood sig
pub fn tls.rsa_pss_verify(n: [u8], e: [u8], hash: HashAlg, digest: [u8], sig: [u8]) fails { BadSignature } requires digest.len == hash.len()
```

RSASSA-PSS verification (RFC 8017 §8.1.2, §9.1.2) with MGF1 over `hash` and a salt as long
as the digest, the only parameters TLS 1.3 allows (RFC 8446 §4.2.3). Refused as
`rsa_pkcs1_verify` refuses, and for a wrong trailer 0xbc, nonzero leftmost bits, a padding
string that is not zeros then 0x01, or a hash that does not match.

<div class="ref-item" id="tls-sealed_len"><a class="ref-name" href="#tls-sealed_len">tls.sealed_len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/record.blood#L405" target="_blank" rel="noopener" title="tls.sealed_len on GitHub">pkg/tls/record.blood ↗</a></div>

```blood sig
pub fn tls.sealed_len(n: u64) -> u64
```

The most `Session.seal` appends for `n` bytes of plaintext: the plaintext,
`RECORD_OVERHEAD` for each record of up to `RECORD_MAX_PLAIN`, and a `KEY_UPDATE_RECORD_LEN`
for each KeyUpdate that can fall due.

<div class="ref-item" id="tls-verify_server_chain"><a class="ref-name" href="#tls-verify_server_chain">tls.verify_server_chain</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/x509/verify.blood#L435" target="_blank" rel="noopener" title="tls.verify_server_chain on GitHub">pkg/tls/x509/verify.blood ↗</a></div>

```blood sig
pub fn tls.verify_server_chain(roots: TrustStore, src: [u8], certs: Vec<std.bytes.Span>, name: ServerName, now: std.time.Timestamp) -> Verified fails { CertRejected }
```

Validates a server's certificate path (RFC 5280 §6.1) for `name` at `now` against `roots`.
`certs` are ranges of `src`, each one certificate, the leaf first as Certificate sent them
(RFC 8446 §4.4.2); the rest are candidates in any order, and extras are ignored. Every
certificate the server sent is read by `Cert.parse`, so a SHA-1 signature there is refused
(`UnsupportedSignature`) wherever it sits; an anchor was read by `Cert.parse_anchor`, and an
anchor's own signature, SHA-1 or not, is never verified (§6.1).

The leaf is checked first, each failure at depth 0: `Cert.parse`; `CaAsLeaf` when it says
cA; `NameConstraints` when it carries nameConstraints, which §4.2.1.10 confines to CA
certificates; `KeyUsage` when keyUsage is present with keyCertSign, which needs cA
(§4.2.1.3), or without digitalSignature; `ExtendedKeyUsage` when
extKeyUsage lacks serverAuth, names anyExtendedKeyUsage, or is marked critical;
`NotYetValid` or `Expired` against `now`, both
ends of the validity inclusive (§4.1.2.5); `NameMismatch` unless a subjectAltName entry
covers `name`
(`dns_name_matches` for a `Dns` name against dNSName entries, an exact 4- or 16-byte
iPAddress for an IP).

Then a path is searched depth first, an issuer being a candidate or an anchor whose subject
equals the certificate's issuer byte for byte and whose key verifies its signature
(`verify_signature`). Anchors are tried before candidates, candidates in the order sent; a
certificate already on the path is never added again (so a loop ends), a candidate that
breaks a rule is backed out of and the next tried, and the first path that reaches an anchor
wins. An intermediate at depth d >= 1 must parse, be within its validity, say cA (`NotCa`,
also when it has no basicConstraints), carry keyCertSign when keyUsage is present
(`KeyUsage`), name serverAuth when extKeyUsage is present (`ExtendedKeyUsage`), and have a
pathLenConstraint, when it has one, of at least the number of intermediates below it that are
not self-issued (`PathLenExceeded`, §6.1.4(l)): a self-issued certificate, whose subject is
its issuer byte for byte, is a CA renewing its own key and takes no place. A path holds at most
`X509_MAX_DEPTH` certificates below its anchor: a candidate that would be one more is
`ChainTooDeep`, at the depth it would have taken. On a trust anchor, `notAfter` (`Expired`),
an explicit `extKeyUsage` lacking both `serverAuth` and `anyExtendedKeyUsage`
(`ExtendedKeyUsage`), `pathLenConstraint` (`PathLenExceeded`, §6.1.2(k)), and
`nameConstraints` are enforced, and so are `cA` (`NotCa`) and keyCertSign when keyUsage is
present (`KeyUsage`) unless the anchor is the top of the path byte for byte, a pinned
certificate that vouches only for itself; its signature and `notBefore` remain unchecked
(RFC 5280 §6.1).

Every nameConstraints on the path, the anchor's included, binds every certificate below it
(§4.2.1.10): each entry of its subjectAltName, and its subject, when that is not empty, as
a directoryName. A self-issued intermediate is not bound (§6.1.3(b), (c)); the leaf always is. A name must fall in no excluded subtree of its form, and in a permitted one
when the constraint permits any of its form; a form the constraint does not name is free.
What falling in a subtree means, by form:
  dNSName: the subtree's labels end the name's, with zero or more labels added on the left,
  ASCII case aside. A subtree that begins with `.` needs at least one label added, as Go and
  OpenSSL read it, and an empty subtree holds every name. Under a constraint that names
  dNSName, a name that is no DNS name (an empty label, a byte that is not printable ASCII)
  is refused, and an excluded subtree `x.example.test` refuses the wildcard name `*.example.test` as well,
  which would answer for it, as Chromium reads it.
  iPAddress: the subtree is an address and a mask, 8 or 32 bytes in all, and holds an address
  of its own family that equals it under the mask. IPv4 and IPv6 are one form, so a
  constraint that permits one family only leaves every address of the other outside. An
  excluded IPv4 subtree also refuses an IPv4-mapped IPv6 address (`::ffff:0:0/96`, RFC 4291
  §2.5.5.2) whose embedded IPv4 address falls inside it.
  directoryName: the subtree's RDNs are the name's first RDNs (RFC 5280 §7.1): ATV `SET`s
  are compared unordered, and ASCII `UTF8String`/`PrintableString`/`IA5String` values are
  lowercased with leading/trailing whitespace trimmed and internal whitespace collapsed to one
  space, and a value of spaces only becomes one space. Non-ASCII values, values holding an
  ASCII control byte other than whitespace, and other string tags fail closed (matched under
  `excludedSubtrees`, exact DER under `permittedSubtrees`).
  Every other form (rfc822Name, uniformResourceIdentifier and the rest) is never compared: a
  certificate carrying a name of a form the constraint names, permitted or excluded, is
  refused.
`NameConstraints` on a violation, at the depth of the certificate whose name it is. One
comparison is one name against one subtree of its form: a name is compared with every
excluded subtree, then with the permitted ones in the order written up to the first that
holds it. More than `X509_NAME_BUDGET` comparisons in one call is `ConstraintBudget`, at
the depth of the certificate being compared.

A certificate the OS distrusts (`TrustStore.insert_denied_der`, from `RootSource.Der.denied`) is
refused wherever it would sit, matched by `TBSCertificate` when strict DER `Certificate`
outer-envelope TLV framing holds (or exact bytes when that framing fails): as the leaf, before
anything else is judged (`UnknownIssuer` at depth 0); as an intermediate or an anchor, which is
backed out of like any other that breaks a rule (`UnknownIssuer` at the depth it would take),
so a path through a certificate the OS has not distrusted can still verify.

When no path verifies, the failure is that of the deepest certificate reached, at its
depth: `BadSignature` when an issuer with the right name did not verify it
(`UnsupportedSignature` when that issuer's key is of no kind the certificate's algorithm
signs with), `UnknownIssuer` when nothing off the path has that name, otherwise the rule the
last candidate tried there broke. More than `X509_SIGNATURE_BUDGET` signature checks in one
call is `SignatureBudget`, at the depth being searched.

<div class="ref-item" id="tls-verify_signature"><a class="ref-name" href="#tls-verify_signature">tls.verify_signature</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/x509/verify.blood#L245" target="_blank" rel="noopener" title="tls.verify_signature on GitHub">pkg/tls/x509/verify.blood ↗</a></div>

```blood sig
pub fn tls.verify_signature(alg: SigAlg, key: PublicKey, key_src: [u8], msg: [u8], sig: [u8]) fails { BadSignature }
```

Verifies `sig` over `msg` under `key`, whose ranges are ranges of `key_src`: hashes `msg`
with the algorithm's digest and calls `rsa_pkcs1_verify`, `rsa_pss_verify`, `ecdsa_verify`
or `std.crypto.ed25519_verify`. A key of the wrong kind for `alg` fails like a wrong
signature: an RSA key under ECDSA, a P-256 key under RSASSA-PSS, and an `RsaForm.Pss` key
under anything but `SigAlg.RsaPss` (RFC 4055 §1.2). Certificates and CertificateVerify both
come through here.


## Constants

<div class="ref-item" id="tls-AEAD_NONCE_LEN"><a class="ref-name" href="#tls-AEAD_NONCE_LEN">tls.AEAD_NONCE_LEN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/types.blood#L48" target="_blank" rel="noopener" title="tls.AEAD_NONCE_LEN on GitHub">pkg/tls/types.blood ↗</a></div>

```blood sig
pub const tls.AEAD_NONCE_LEN: u64
```

<div class="ref-item" id="tls-AEAD_TAG_LEN"><a class="ref-name" href="#tls-AEAD_TAG_LEN">tls.AEAD_TAG_LEN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/types.blood#L49" target="_blank" rel="noopener" title="tls.AEAD_TAG_LEN on GitHub">pkg/tls/types.blood ↗</a></div>

```blood sig
pub const tls.AEAD_TAG_LEN: u64
```

<div class="ref-item" id="tls-GCM_MAX_LEN"><a class="ref-name" href="#tls-GCM_MAX_LEN">tls.GCM_MAX_LEN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/aead.blood#L10" target="_blank" rel="noopener" title="tls.GCM_MAX_LEN on GitHub">pkg/tls/aead.blood ↗</a></div>

```blood sig
pub const tls.GCM_MAX_LEN: u64
```

Uniform AEAD input budget. The record layer separately checks the smaller post-decrypt
TLSInnerPlaintext bound, including padding (§5.4).

<div class="ref-item" id="tls-GROUPS"><a class="ref-name" href="#tls-GROUPS">tls.GROUPS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/types.blood#L95" target="_blank" rel="noopener" title="tls.GROUPS on GitHub">pkg/tls/types.blood ↗</a></div>

```blood sig
pub const tls.GROUPS: [Group; 3]
```

Every group the implementation decodes and a server may negotiate. ClientHello carries a
share for its first configured group only; a server that wants another says so with
HelloRetryRequest (§4.1.4).

<div class="ref-item" id="tls-HASH_MAX_LEN"><a class="ref-name" href="#tls-HASH_MAX_LEN">tls.HASH_MAX_LEN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/types.blood#L34" target="_blank" rel="noopener" title="tls.HASH_MAX_LEN on GitHub">pkg/tls/types.blood ↗</a></div>

```blood sig
pub const tls.HASH_MAX_LEN: u64
```

The longest digest: the size of a buffer that holds any suite's secret.

<div class="ref-item" id="tls-RECORD_HEADER_LEN"><a class="ref-name" href="#tls-RECORD_HEADER_LEN">tls.RECORD_HEADER_LEN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/record.blood#L12" target="_blank" rel="noopener" title="tls.RECORD_HEADER_LEN on GitHub">pkg/tls/record.blood ↗</a></div>

```blood sig
pub const tls.RECORD_HEADER_LEN: u64
```

ContentType, legacy_record_version and a 16-bit length (§5.1).

<div class="ref-item" id="tls-RECORD_MAX_CIPHER"><a class="ref-name" href="#tls-RECORD_MAX_CIPHER">tls.RECORD_MAX_CIPHER</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/record.blood#L16" target="_blank" rel="noopener" title="tls.RECORD_MAX_CIPHER on GitHub">pkg/tls/record.blood ↗</a></div>

```blood sig
pub const tls.RECORD_MAX_CIPHER: u64
```

2^14 + 256: the most a protected record's body may be (§5.2).

<div class="ref-item" id="tls-SIG_CERT_ONLY"><a class="ref-name" href="#tls-SIG_CERT_ONLY">tls.SIG_CERT_ONLY</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/types.blood#L174" target="_blank" rel="noopener" title="tls.SIG_CERT_ONLY on GitHub">pkg/tls/types.blood ↗</a></div>

```blood sig
pub const tls.SIG_CERT_ONLY: [u16; 3]
```

`rsa_pkcs1_sha256`, `_sha384`, `_sha512`: offered after `SIG_SCHEMES` because a certificate
may still be signed with them (RFC 8446 §4.2.3), never accepted in CertificateVerify.

<div class="ref-item" id="tls-SIG_SCHEMES"><a class="ref-name" href="#tls-SIG_SCHEMES">tls.SIG_SCHEMES</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/types.blood#L166" target="_blank" rel="noopener" title="tls.SIG_SCHEMES on GitHub">pkg/tls/types.blood ↗</a></div>

```blood sig
pub const tls.SIG_SCHEMES: [SigScheme; 9]
```

The schemes in the order `signature_algorithms` offers them.

<div class="ref-item" id="tls-SUITES"><a class="ref-name" href="#tls-SUITES">tls.SUITES</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/types.blood#L56" target="_blank" rel="noopener" title="tls.SUITES on GitHub">pkg/tls/types.blood ↗</a></div>

```blood sig
pub const tls.SUITES: [CipherSuite; 3]
```

The suites in the order ClientHello offers them.


## Trait implementations

<p class="ref-impls"><code id="tls-awslc-Eq_for_KeyUpdateTail">Eq for tls.awslc.KeyUpdateTail</code> <code id="tls-Cert-Eq_for_San">Eq for tls.Cert.San</code> <code id="tls-Cert-Show_for_San">Show for tls.Cert.San</code> <code id="tls-Conn-Eq_for_Issuer">std.Eq for tls.Conn.Issuer</code> <code id="tls-Eq_for_AeadAlg">Eq for tls.AeadAlg</code> <code id="tls-Eq_for_Alert">Eq for tls.Alert</code> <code id="tls-Eq_for_BadDer">Eq for tls.BadDer</code> <code id="tls-Eq_for_BadKeyShare">Eq for tls.BadKeyShare</code> <code id="tls-Eq_for_BadServerName">Eq for tls.BadServerName</code> <code id="tls-Eq_for_BadSignature">Eq for tls.BadSignature</code> <code id="tls-Eq_for_BadTag">Eq for tls.BadTag</code> <code id="tls-Eq_for_CertError">Eq for tls.CertError</code> <code id="tls-Eq_for_CertRejected">Eq for tls.CertRejected</code> <code id="tls-Eq_for_CertWriteError">Eq for tls.CertWriteError</code> <code id="tls-Eq_for_CipherSuite">Eq for tls.CipherSuite</code> <code id="tls-Eq_for_ConnectionRole">Eq for tls.ConnectionRole</code> <code id="tls-Eq_for_Curve">Eq for tls.Curve</code> <code id="tls-Eq_for_Error">Eq for tls.Error</code> <code id="tls-Eq_for_Frame">Eq for tls.Frame</code> <code id="tls-Eq_for_Group">Eq for tls.Group</code> <code id="tls-Eq_for_HashAlg">Eq for tls.HashAlg</code> <code id="tls-Eq_for_HsExt">std.Eq for tls.HsExt</code> <code id="tls-Eq_for_KeyUpdateTail">Eq for tls.KeyUpdateTail</code> <code id="tls-Eq_for_Opened">Eq for tls.Opened</code> <code id="tls-Eq_for_PeerInfo">Eq for tls.PeerInfo</code> <code id="tls-Eq_for_Phase">Eq for tls.Phase</code> <code id="tls-Eq_for_RecordKind">Eq for tls.RecordKind</code> <code id="tls-Eq_for_RsaForm">Eq for tls.RsaForm</code> <code id="tls-Eq_for_Rule">Eq for tls.Rule</code> <code id="tls-Eq_for_RuleBroken">Eq for tls.RuleBroken</code> <code id="tls-Eq_for_ServerConfigError">Eq for tls.ServerConfigError</code> <code id="tls-Eq_for_ServerKeyKind">Eq for tls.ServerKeyKind</code> <code id="tls-Eq_for_ServerName">Eq for tls.ServerName</code> <code id="tls-Eq_for_ServerPeer">Eq for tls.ServerPeer</code> <code id="tls-Eq_for_SigAlg">Eq for tls.SigAlg</code> <code id="tls-Eq_for_SigScheme">Eq for tls.SigScheme</code> <code id="tls-Eq_for_Step">std.Eq for tls.Step</code> <code id="tls-Eq_for_UpdateRequest">Eq for tls.UpdateRequest</code> <code id="tls-Eq_for_X509Purpose">Eq for tls.X509Purpose</code> <code id="tls-io-Eq_for_Flow">Eq for tls.io.Flow</code> <code id="tls-io-Eq_for_Flush">Eq for tls.io.Flush</code> <code id="tls-io-Eq_for_HandshakeError">Eq for tls.io.HandshakeError</code> <code id="tls-io-Show_for_Flow">Show for tls.io.Flow</code> <code id="tls-io-Show_for_Flush">Show for tls.io.Flush</code> <code id="tls-io-Show_for_HandshakeError">Show for tls.io.HandshakeError</code> <code id="tls-Show_for_AeadAlg">Show for tls.AeadAlg</code> <code id="tls-Show_for_Alert">Show for tls.Alert</code> <code id="tls-Show_for_BadDer">Show for tls.BadDer</code> <code id="tls-Show_for_BadKeyShare">Show for tls.BadKeyShare</code> <code id="tls-Show_for_BadServerName">Show for tls.BadServerName</code> <code id="tls-Show_for_BadSignature">Show for tls.BadSignature</code> <code id="tls-Show_for_BadTag">Show for tls.BadTag</code> <code id="tls-Show_for_CertError">Show for tls.CertError</code> <code id="tls-Show_for_CertRejected">Show for tls.CertRejected</code> <code id="tls-Show_for_CertWriteError">Show for tls.CertWriteError</code> <code id="tls-Show_for_CipherSuite">Show for tls.CipherSuite</code> <code id="tls-Show_for_Curve">Show for tls.Curve</code> <code id="tls-Show_for_Error">Show for tls.Error</code> <code id="tls-Show_for_Frame">Show for tls.Frame</code> <code id="tls-Show_for_Group">Show for tls.Group</code> <code id="tls-Show_for_HashAlg">Show for tls.HashAlg</code> <code id="tls-Show_for_Opened">Show for tls.Opened</code> <code id="tls-Show_for_PeerInfo">Show for tls.PeerInfo</code> <code id="tls-Show_for_Phase">Show for tls.Phase</code> <code id="tls-Show_for_RecordKind">Show for tls.RecordKind</code> <code id="tls-Show_for_RsaForm">Show for tls.RsaForm</code> <code id="tls-Show_for_Rule">Show for tls.Rule</code> <code id="tls-Show_for_RuleBroken">Show for tls.RuleBroken</code> <code id="tls-Show_for_Secret32">std.Show for tls.Secret32</code> <code id="tls-Show_for_Secret48">std.Show for tls.Secret48</code> <code id="tls-Show_for_ServerConfigError">Show for tls.ServerConfigError</code> <code id="tls-Show_for_ServerKey">std.Show for tls.ServerKey</code> <code id="tls-Show_for_ServerKeyKind">Show for tls.ServerKeyKind</code> <code id="tls-Show_for_ServerName">Show for tls.ServerName</code> <code id="tls-Show_for_ServerPeer">Show for tls.ServerPeer</code> <code id="tls-Show_for_SigAlg">Show for tls.SigAlg</code> <code id="tls-Show_for_SigScheme">Show for tls.SigScheme</code> <code id="tls-Show_for_Step">std.Show for tls.Step</code> <code id="tls-Show_for_UpdateRequest">Show for tls.UpdateRequest</code></p>


## Files

| File | Items |
|---|---|
| [pkg/tls/aead.blood](https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/aead.blood) | 8 |
| [pkg/tls/aes_gcm.blood](https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/aes_gcm.blood) | 2 |
| [pkg/tls/awslc/live.blood](https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/awslc/live.blood) | 1 |
| [pkg/tls/awslc/sys.blood](https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/awslc/sys.blood) | 1 |
| [pkg/tls/bytes.blood](https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/bytes.blood) | 1 |
| [pkg/tls/ct.blood](https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/ct.blood) | 2 |
| [pkg/tls/der.blood](https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/der.blood) | 20 |
| [pkg/tls/ecdsa.blood](https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/ecdsa.blood) | 13 |
| [pkg/tls/handshake.blood](https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/handshake.blood) | 13 |
| [pkg/tls/handshake/client.blood](https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/handshake/client.blood) | 14 |
| [pkg/tls/handshake/server.blood](https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/handshake/server.blood) | 6 |
| [pkg/tls/hkdf.blood](https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/hkdf.blood) | 4 |
| [pkg/tls/io/stream.blood](https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/io/stream.blood) | 44 |
| [pkg/tls/io/wire.blood](https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/io/wire.blood) | 22 |
| [pkg/tls/record.blood](https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/record.blood) | 17 |
| [pkg/tls/rsa_sign.blood](https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/rsa_sign.blood) | 5 |
| [pkg/tls/rsa.blood](https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/rsa.blood) | 4 |
| [pkg/tls/server_config.blood](https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/server_config.blood) | 4 |
| [pkg/tls/service.blood](https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/service.blood) | 29 |
| [pkg/tls/sha2.blood](https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/sha2.blood) | 21 |
| [pkg/tls/sign.blood](https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/sign.blood) | 3 |
| [pkg/tls/trust.blood](https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/trust.blood) | 12 |
| [pkg/tls/types.blood](https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/types.blood) | 94 |
| [pkg/tls/unaudited.blood](https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/unaudited.blood) | 1 |
| [pkg/tls/x509.blood](https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/x509.blood) | 5 |
| [pkg/tls/x509/name.blood](https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/x509/name.blood) | 3 |
| [pkg/tls/x509/san.blood](https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/x509/san.blood) | 2 |
| [pkg/tls/x509/verify.blood](https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/x509/verify.blood) | 3 |
| [pkg/tls/x509/write.blood](https://github.com/anomalyco/blood/blob/v0.0.28/pkg/tls/x509/write.blood) | 10 |

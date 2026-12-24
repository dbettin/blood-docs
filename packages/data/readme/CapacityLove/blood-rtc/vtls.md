# vtls

TLS without I/O, and `io/`, the same over a non-blocking socket. This is a fork of the TLS package from the Blood repository:
changes inside the original files are marked `fork:`; `tls12`, `mlkem` and `p521` are new files. What it adds:

- a TLS 1.2 client: ECDHE with AES-GCM, ChaCha20-Poly1305 and AES-CBC, the defaults of Go's crypto/tls;
- X25519MLKEM768 and P-521 key exchange, in both roles;
- the TLS 1.3 handshake for QUIC (RFC 9001), both roles: `Client.quic` and `TlsServer.quic`, used by
  [blood-net/quic](https://github.com/CapacityLove/blood-net/tree/main/quic);
- RSA keys from 1024 bits, self-signed server certificates in the trust store, `accept_any_certificate`.

Offered groups, in order: X25519MLKEM768, X25519, P-256, P-384, P-521. The first hello also carries an X25519 share, so a server without
ML-KEM needs no extra round trip.

**Unaudited.** Opening CBC records is not constant-time, see the [root README](../README.md#security).

Not included: a TLS 1.2 server, session resumption, 0-RTT, ECH, certificates on P-521.

`./check.sh` compares ML-KEM-768 and P-521 with Go's crypto/mlkem and crypto/ecdh, then connects to Go's crypto/tls in both directions:
sixteen handshakes with different groups, with HelloRetryRequest and with TLS 1.2.

# dtls: DTLS 1.2 for WebRTC in Blood

A sans-I/O state machine: datagrams and `now_ns` in; datagrams, a timer deadline and SRTP keys out.
Targets Blood 0.0.22 and depends on the sibling package `vtls` (`../vtls`).

**The cryptography is unaudited**: `vtls` is an early version that has had no security audit, and neither has this package.

```blood
let id = dtls.DtlsIdentity.generate(random_48, unix_s, 30)      // one for all connections; id.sdp_fingerprint() goes into SDP
let c = dtls.DtlsConn.new(.Client, id, peer_sha256, dtls.DtlsConfig {}, random_64, now)
while c.poll_transmit() is .Some(d) { /* send d */ }            // after new, feed, on_timeout and close
c.feed(datagram, now)                                           // only datagrams whose first byte is 20..63
if c.next_timeout() is .Some(at) { /* at time at, call c.on_timeout(at) */ }
c.state()       // Handshaking | Connected | Closed | Failed { reason }
c.srtp_keys()   // Option<DtlsSrtpKeys>: profile, client_key, server_key, client_salt, server_salt, salt_len
c.send(bytes)                                                   // application data, one datagram; false if longer than DTLS_MAX_DATA
while c.poll_data() is .Some(d) { /* data from the peer */ }    // after feed
c.close()       // close_notify; c.wipe() also erases the SRTP keys
```
`dtls.dtls_parse_fingerprint("sha-256 AB:CD:…")` reads a fingerprint from SDP. `DtlsConfig` holds the settings: groups, SRTP
profiles, `needs_srtp`, `hello_verify`, `first_timeout_ns`. The caller sets the overall handshake time limit: the state machine itself
retransmits a flight forever.

## What it does
- Client and server, ECDHE_ECDSA_WITH_AES_128_GCM_SHA256; the client also ECDHE_RSA_WITH_AES_128_GCM_SHA256. X25519 and P-256.
- Mutual authentication: SHA-256 fingerprint, ServerKeyExchange and CertificateVerify signatures, Finished. The peer's certificate
  may be ECDSA P-256 or RSA (PSS and PKCS#1 with SHA-256), in either role. Our own is always ECDSA P-256.
- use_srtp (0x0008, then 0x0007, then 0x0001), extended_master_secret, renegotiation_info, HelloVerifyRequest.
- Fragmentation, reordering, duplicates, flight retransmission (1 s, doubling up to a minute; sooner if the peer has resent its own
  flight), a 64-record replay window, application data, close_notify, fatal alerts. Datagrams of up to 1200 bytes.

## What it does not do
- DTLS 1.3, Connection ID, session resumption, renegotiation, P-384, AES-256 and ChaCha20 record suites, MKI.
- Data that is not taken with `poll_data` is kept up to 1024 records, then dropped. Data that overtakes the handshake is dropped too.

## Differences from pion/dtls 3.1.15
- A wrong fingerprint aborts the handshake right at Certificate.
- A ClientHello with a cookie is not compared with the first one: only the second goes into the handshake hash.
- A plaintext fatal alert is accepted until the handshake completes, as in pion: anyone who can see the ports can forge one.
- If you narrow `groups` to X25519 alone, OpenSSL rejects our P-256 certificate (alert 47): the certificate's curve must be in the list.

## Testing
`./check.sh [repeats]` runs check, lint, the Blood tests (including 200 thousand corrupted datagrams), interop with pion and OpenSSL
over UDP 127.0.0.1:21000–21999, and a CPU benchmark. It needs Go and OpenSSL. The interop tests are in `oracle/`, their Blood peer
in `peer/`.
Interop runs with 30% loss, but at most six datagrams per connection: every loss doubles the retransmission timeout, and otherwise
rare bad luck (about one connection in five hundred) does not fit into 45 seconds. That is not a hang; a trace of the datagrams is
printed on failure.

# blood-rtc

WebRTC for [Blood](https://github.com/anomalyco/blood): enough to hold a voice or video call, written in Blood from the
socket's bytes up. No C, no FFI. Every package is a state machine without I/O: you own the sockets, the clock and the loop.

> **Experimental and unaudited.** Blood is pre-alpha, and nobody has audited the cryptography here. Do not protect anything
> that matters with it. Known weak spots are listed [below](#security).

| Package | What it is | Checked against |
|---|---|---|
| [`webrtc`](webrtc) | A peer connection: offer, answer, trickle, media. ICE, DTLS, SRTP and SCTP put together | pion/webrtc 4.2.26 |
| [`sfu`](sfu) | Rooms: a server that passes sound, video and messages on between participants | pion/webrtc 4.2.26 |
| [`ice`](ice) | ICE agent, STUN and TURN clients (UDP, TCP, TLS) | pion/ice 4.4.8, pion/turn |
| [`dtls`](dtls) | DTLS 1.2 client and server with `use_srtp` | pion/dtls 3.1.15, OpenSSL |
| [`rtp`](rtp) | RTP, SRTP, RTCP, SDP, track statistics | pion/srtp 3.1.3, pion/webrtc, aiortc |
| [`sctp`](sctp) | SCTP over DTLS and data channels | pion/sctp 1.12.0, pion/datachannel 1.6.3 |
| [`opus`](opus) | Opus encoder and decoder, an audio level meter | RFC 8251 vectors, libopus 1.5.2, pion/opus 0.1.0 |
| [`livekit`](livekit) | LiveKit signaling messages | livekit/protocol 1.54.1 |
| [`vtls`](vtls) | TLS 1.3 and 1.2 client, TLS 1.3 server; a fork of Blood's own package | Go 1.26 crypto/tls, crypto/mlkem, crypto/ecdh |

Targets **Blood 0.0.22**. Blood changes quickly; other versions may not compile.

## Use it

```blood
Package {
    name: "myapp"
    deps: [
        Dep { name: "webrtc", source: .Git { url: "https://github.com/CapacityLove/blood-rtc", tag: "v0.5.0", path: "webrtc" }, caps: [.Fs] }
    ]
    grants: [
        Grant { via: ["webrtc", "dtls"], caps: [.Fs] }
        Grant { via: ["webrtc", "dtls", "vtls"], caps: [.Fs] }
    ]
}
```

Then run `blood pkg lock`. The grants are there because `vtls` can read the system's root certificates; nothing else here touches files. `opus`,
`rtp`, `ice`, `sctp` and `livekit` need neither caps nor grants.

[`webrtc/README.md`](webrtc/README.md) shows how to drive a connection, and [`webrtc/demo`](webrtc/demo) is a complete program:
sockets, a poll loop, audio and video.

## Compared with Go

The aim is to cover what a voice agent, a load generator, a bot or a small room server takes from the Go stack, not all of pion.

| | pion / Go | blood-rtc |
|---|---|---|
| ICE: host, srflx, prflx, relay; trickle, restart, consent | yes | yes |
| TURN over UDP, TCP, TLS | yes | yes |
| ICE-TCP | active and passive | active |
| mDNS candidates, `stuns:`, TURN over DTLS | yes | no |
| DTLS 1.2, both roles, mutual fingerprints | yes | yes |
| Other DTLS suites, resumption, Connection ID | yes | no |
| SRTP: AES-128-CM-SHA1-80, AES-128-GCM, AES-256-GCM | yes | yes |
| Other SRTP profiles (SHA1-32, AES-256-CM), MKI | yes | no |
| RTCP: SR, RR, BYE, NACK, PLI | yes | yes |
| TWCC, REMB, bandwidth estimation, RTX, FEC, RED, simulcast | yes, partly | parsed at most |
| Sending Opus and VP8 | yes | yes |
| H.264, VP9, AV1 and other codecs | yes | no |
| Reassembling received video frames | yes | no, packets only |
| Data channels (SCTP): ordered or not, limited resends or lifetime | yes | yes |
| SCTP message interleaving, zero checksum, adding data channels to a running call | yes | no |
| Renegotiation: adding or removing tracks in a running call | yes | yes, by the side that made the first offer |
| Rooms (an SFU) | LiveKit, ion | a small one: no simulcast, no bandwidth estimation |
| Opus decoding | yes | yes, closer to libopus |
| Opus encoding | no | yes: SILK, CELT and hybrid, on par with libopus in quality |
| LiveKit signaling | every message | what a participant needs to join, publish and subscribe |
| TLS 1.3 with X25519, P-256, P-384, P-521, X25519MLKEM768 | yes | yes |
| TLS 1.2 | client and server | client |
| TLS session resumption, 0-RTT, ECH | resumption and ECH | no |

## Security

- No part has had a security audit.
- `vtls/tls12.blood`: opening CBC records is not constant-time (Lucky Thirteen). TLS 1.3 and the AEAD suites do not go through it.
- AES-CM in `rtp` and CBC in `vtls` use table-based software AES, which leaks timing through the cache. SRTP prefers GCM, which uses
  the CPU's instructions.
- The TLS client accepts 1024-bit RSA keys, as Go does for old servers. Certificates on P-521 are not supported.
- `ClientConfig.accept_any_certificate` turns off server authentication. It is off by default.

If you find a hole, open an issue.

## Checks

`blood check` in any folder checks the whole workspace. Every package has a script that runs its tests and a live exchange with the
Go implementation; it needs Blood 0.0.22 and Go 1.26:

```sh
vtls/check.sh; dtls/check.sh; rtp/check.sh; sctp/check.sh; webrtc/check.sh; sfu/check.sh; livekit/check.sh; opus/check.sh; ice/oracle/run.sh
```

Everything here has only been run on Linux x86-64.

## Licence

MIT, see [LICENSE](LICENSE). Two parts come from elsewhere: `vtls` and `rtp/src/aes.blood` from Blood (MIT, `vtls/LICENSE`), and `opus`
is a port of libopus (three-clause BSD, `opus/COPYING`).

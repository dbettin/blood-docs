# sfu

Rooms: a server that passes everybody's sound, video and data channel messages on to everybody else in the room, without decoding or
mixing them. `sfu` is the library, without I/O like its neighbours; [`serve`](serve) is a server made of it. Opus, VP8 and data channels.

> The cryptography under this has not been audited. Do not protect anything that matters with it.

## The server

```sh
blood build sfuserve.main -o sfuserve --release
SFU_SECRET=... ./sfuserve --listen 10.0.0.5:7880 --udp 7882 --public 203.0.113.7
```

WebSocket on TCP 7880; media on UDP from 7882 up, one port for each worker thread. A room lives on one worker. There is no TLS: put a
proxy in front, since browsers give the microphone only to HTTPS pages, and those may only open `wss://`. The media are always encrypted.
Raise `net.core.rmem_default` to a few megabytes for more than a hundred participants: Blood cannot set a socket's buffers without FFI.

Without `SFU_SECRET` the server lets everybody in, so it then refuses to listen on an address that others can reach, unless told `--open`.

### Signaling

JSON text messages. The first one from the client is `join`; the server answers with `welcome` or with `error` and hangs up.

| Client says | |
|---|---|
| `{"type":"join","room":"…","name":"…","token":"…"}` | Room and name have up to 128 bytes. `token`: see below |
| `{"type":"offer","sdp":"…"}` | What the client sends, on its `publish` connection. Again whenever that changes; after five in a row the next ones are answered at most twice a second, and only the latest |
| `{"type":"answer","sdp":"…"}` | To the server's `offer` |
| `{"type":"leave"}` | Closing the WebSocket does the same |

| Server says | |
|---|---|
| `{"type":"welcome","id":"p7","participants":[{"id":"p5","name":"…"}]}` | The client's id and who is there already |
| `{"type":"joined","id":"p8","name":"…"}`, `{"type":"left",…}` | |
| `{"type":"answer","sdp":"…"}` | To the client's `offer` |
| `{"type":"offer","sdp":"…"}` | What the others send, on the client's `subscribe` connection. Again when it changes, after the last one was answered |
| `{"type":"error","why":"…"}`, `{"type":"gone","why":"…"}` | After `gone` the server hangs up; it does so after the first message that is not JSON of this kind, too |

Two connections, as in LiveKit, so that offers never cross. A track's stream id is its sender's `id`, the track id is the sender's own if it
is made of up to 64 letters, digits and `-_.{}`. Descriptions are complete: candidates from the client are not needed and are ignored,
because the server only answers to where checks come from. In a browser (not tried yet, see below):

```js
const ws = new WebSocket("wss://example.org/"), publish = new RTCPeerConnection(), subscribe = new RTCPeerConnection()
const say = m => ws.send(JSON.stringify(m))
for (const t of media.getTracks()) publish.addTrack(t)
const chat = publish.createDataChannel("chat")
subscribe.ontrack = e => show(e.streams[0].id, e.track)
ws.onopen = () => say({ type: "join", room: "lobby", name: "Ann", token })
ws.onmessage = async e => {
  const m = JSON.parse(e.data)
  if (m.type === "welcome") { await publish.setLocalDescription(); say({ type: "offer", sdp: publish.localDescription.sdp }) }
  if (m.type === "answer") await publish.setRemoteDescription(m)
  if (m.type === "offer") { await subscribe.setRemoteDescription(m); await subscribe.setLocalDescription(); say({ type: "answer", sdp: subscribe.localDescription.sdp }) }
}
```

A token is `EXPIRY.SIGNATURE`: seconds since 1970, and HMAC-SHA256 in hex, keyed with the secret, over `EXPIRY`, room and name with line
breaks between them. `sfu.token` makes one; so does this: `printf '%s\n%s\n%s' $EXPIRY lobby Ann | openssl dgst -sha256 -hmac "$SFU_SECRET"`.
It is checked once, at the door.

### Data channels

What comes on a channel goes to every other participant, on the channel with the same label, protocol, ordering and limits. If the
participant has opened such a channel on `publish`, it comes there, otherwise the server opens one on `subscribe` (then `ondatachannel`
fires). **The receiver is not told who sent a message**, and nothing the sender writes about itself is checked: put a name into the message
if you need one, and do not trust it. The sender never gets its own message back.

A message is dropped for a participant that is not connected yet, or for whom a megabyte of earlier messages is unconfirmed on all its
channels together, where each message counts for some 200 bytes more than it has. So even a reliable channel can have holes for somebody
whose network is too slow: `Rooms.withheld` counts them.

A channel that the server opened is closed when the participant whose message it was opened for leaves, unless somebody still there has
opened the same one; the next message opens it again. Label and protocol have up to 1024 bytes together: a longer channel is closed.

## The library

```blood
let rooms = sfu.Rooms.new(sfu.SfuConfig {}, identity, public_address, random_32)
let who = rooms.join("lobby", "Ann", now)?         // after checking whether she may
rooms.signal(who, text, now)                       // her messages: offer, answer, leave
rooms.leave(who, now)                              // her signaling is gone
```

and in the loop, every few milliseconds and whenever the socket has something:

```blood
let now = std.sys.Clock.now()
while true {
    b.clear()
    let info = std.sys.Net.recv_from(udp, mut b, 65535) catch { std.sys.IoError { .. } => break }
    rooms.datagram(info.addr, b.view_of(), now)
}
rooms.wake(now, std.sys.Clock.wall().ns.to_u64())
while rooms.poll() is .Some(action) {
    match move action {
        .Send { to, bytes } => { let _ = std.sys.Net.send_to(udp, to, bytes.view_of()) ?? 0 }
        .Signal { who, text } => tell(who, text)
        .Gone { who, why } => hang_up(who, why)
    }
}
```

One `Rooms` belongs to one thread and one socket. An address gets state only after a check signed with a participant's password has come
from it, and moves to another participant only when that one has answered a check of ours there, or the first no longer does. `SfuConfig`
limits what participants can take up: 100 and 200 tracks in a room, 8 tracks and 32 channels each, messages of 64 KB. A track goes to the
others once its sender's `publish` connection is up. `answer_most` says how long a signaling message to accept.

## Compared with LiveKit

| | LiveKit server | sfu |
|---|---|---|
| Join, publish, subscribe, leave, late joiners | yes | yes |
| NACK both ways, answered from the server's own history | yes | yes, video only |
| Key frame requests passed to the sender, throttled, repeated until one comes | yes | yes, at most one in 500 ms |
| Data between participants | yes, with the sender's identity | yes, plain data channels, without it |
| Tokens | JWT with permissions | HMAC over room and name, no permissions |
| Many rooms on many cores | yes | yes, a room on one core |
| Codecs | Opus, VP8, H.264, VP9, AV1, … | Opus, VP8 |
| Simulcast, SVC, bandwidth estimation, pacing | yes | no |
| Choosing tracks, muting on the server, active speakers | yes | no, everybody gets everything |
| Its own TURN server, ICE over TCP | yes | no |
| Reconnecting without joining again | yes | no |
| Recording, SIP, clusters, webhooks, admin API | yes | no |

## No

- **Simulcast, bandwidth estimation, pacing.** Everybody gets the one quality that the sender sends. Who cannot take it loses packets.
- **Recording, clusters, choosing tracks.** A room of n gets n - 1 copies of every packet, on one core.
- **Resending without end.** A packet is sent again at most every 50 ms, and no more bytes are sent again than were sent.
- **Resending sound.** Neither side asks for lost Opus packets again; the codec conceals them.
- **ICE restart, resuming.** A client that loses its connections joins again.
- **Header extensions** (audio level, video orientation) are not passed on; neither are data channels with a preset id (`negotiated`).
- **More than one participant's worth of trust.** Everybody in a room may send to everybody, and one can fill the others' download.
- **Browsers were not tried**, only pion and this repository's own client. **Only Linux x86-64 was.**

## Numbers

Against a small SFU made of pion's parts (`oracle/sfu.go`: the same signaling, one UDP port, NACK, reports, throttled key frame requests;
Go 1.26, pion/webrtc 4.2.26). Everybody sends 50 Opus packets of 100 bytes and 25 VP8 frames of 2500 bytes a second, 125 packets and
0.57 Mbit/s in all, and gets everybody else's. Server and participants share an 8-core AMD EPYC virtual machine over the loopback
interface, the server is pinned to its cores. Medians of three runs of five seconds; "on the way" is from one participant to another.

| Server | Cores | Rooms × people | Packets/s out | Gbit/s out | Lost | On the way, p50 / p99 | CPU, % of a core | Memory |
|---|---|---|---|---|---|---|---|---|
| sfu | 1 | 8 × 10 | 90,000 | 0.41 | 0 | 0.3 / 1 ms | 29 | 196 MB |
| pion | 1 | 8 × 10 | 90,000 | 0.41 | 0.04% | 0.5 / 10 ms | 54 | 1.1 GB |
| **sfu** | 1 | **24 × 10** | **270,000** | 1.2 | 0.01% | 0.3 / 1 ms | 65 | 581 MB |
| sfu, too much | 1 | 28 × 10 | 312,000 | 1.4 | 1.1% | 1.7 / 5 ms | 95 | 681 MB |
| pion, too much | 1 | 10 × 10 | 112,000 | 0.51 | 0.8% | 0.7 / 35 ms | 68 | 1.4 GB |
| sfu | 1 | 1 × 30 | 109,000 | 0.50 | 0 | 0.5 / 2 ms | 36 | 233 MB |
| pion | 1 | 1 × 30 | 109,000 | 0.50 | 0 | 1.1 / 16 ms | 61 | 1.2 GB |
| **sfu** | 1 | **1 × 45** | **247,000** | 1.1 | 0.03% | 1.5 / 5 ms | 80 | 518 MB |
| pion, too much | 1 | 1 × 40 | 183,000 | 0.83 | 6.3% | 4.3 / 389 ms | 93 | 2.2 GB |
| **sfu** | 2 | **40 × 10** | **450,000** | 2.1 | 0.01% | 0.3 / 1 ms | 110 | 964 MB |
| sfu, too much | 2 | 48 × 10 | 535,000 | 2.4 | 0.8% | 0.6 / 7 ms | 159 | 1.2 GB |
| pion | 2 | 12 × 10 | 135,000 | 0.62 | 0.01% | 0.5 / 10 ms | 89 | 1.7 GB |

Read it with care:

- Both use the system's default socket buffers (about 200 KB). pion loses packets before its cores are busy, when its one socket overflows
  during a pause; it would get further with larger buffers, and pion has settings for that. LiveKit itself was not measured.
- The machine did other work at times, and nothing between two machines or with real network cards was measured. More than two cores were
  not either: the participants needed the rest. All but one participant in a room only count packets, without decrypting them.
- A participant that loses packets makes work that this load does not have.

`./bench.sh blood|pion CORES ROOMS PEOPLE` repeats a line.

## Checks

`./check.sh` runs the tests (among them forged and random datagrams, broken descriptions and WebSocket frames, slow receivers), then a
room on the real server with 11 participants, half pion, half Blood ([`drive`](drive)): sound and pictures from everybody to everybody with
their contents checked, messages, a late joiner, two that leave and one that takes their lines, 20 key frame requests that must become one
or two. Then strangers without tokens, with noise, and with 1500 idle connections. Then the room again with 5% of all datagrams lost each
way, where at most 0.5% of the video packets at pion and 1.6% at Blood's participants may be missing at the end: usually it is about 0.1%.

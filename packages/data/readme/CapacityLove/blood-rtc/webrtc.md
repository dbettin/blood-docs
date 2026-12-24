# webrtc

A peer connection without I/O: [`ice`](../ice), [`dtls`](../dtls), [`rtp`](../rtp) and [`sctp`](../sctp) behind an offer and an
answer. One audio codec (Opus), one video codec (VP8), data channels, everything bundled on one transport.

## Usage

```blood
let me = dtls.DtlsIdentity.generate(random_48, unix_seconds, 30)          // one for all connections
let p = webrtc.Peer.new(webrtc.PeerConfig { offers: true }, me, random_32, now)
p.add_track("microphone", false)
let sdp = p.offer()                                                        // send it, get the answer
p.add_socket(0, local_address, now)                                        // each UDP socket under your number
p.gather_done(now)
p.accept(answer, now)?
```

The other side creates `PeerConfig { offers: false }`, adds its tracks and calls `p.answer(offer, now)?`.

Then, in the loop:

1. After every call, drain `while p.poll() is .Some(action)` and do what it says: send a datagram, open or close a connection, tell the
   other side about a candidate.
2. `p.datagram(socket, from, bytes, now)` for every datagram. A media packet comes back as `PeerPacket`; `p.payload(packet)` is its
   contents, valid until the next call.
3. `p.wake(now, unix_ns)` when `p.wake_at()` comes.
4. Once `is_connected()`, `p.send_audio(track, opus_frame, 960, now)` every 20 ms and `p.send_video(track, vp8_frame, ticks, now)`.
5. `p.close(now)`, then drain the actions once more.

TURN over TCP and TLS uses `stream_up`, `stream_in`, `next_packet` and `stream_down`. With `PeerConfig.ask` the peer asks before it
sends anything to an address from the other side, and waits for `allow`: use it when the other side is not trusted.
`p.media` is the `rtp` session with all its counters.

## Data channels

```blood
let chat = p.open_channel("chat", sctp.ChannelOptions {}, now)             // before offer(), or set PeerConfig.data
let fast = p.open_channel("position", sctp.ChannelOptions { ordered: false, max_retransmits: .Some(0) }, now)
```

`poll` then brings `PeerAction.Channel(event)`: `Open` (the channel can be sent to; `incoming` if the peer opened it), `Message`, `Low`,
`Closed` and `Ended`. Send with `p.send_text(chat, "hi", now)?` and `p.send_binary(chat, bytes, now)?`, look at `p.buffered(chat)`
before sending more, close with `p.close_channel(chat, now)`. An answer always accepts data channels that were offered. If the
descriptions had none, make a new offer once a channel is open and pass its answer to `accept`. Messages of up to 1 MiB are taken;
`PeerConfig.longest` changes that.

## Tracks that come and go

The side that made the first offer may change its tracks at any time: `add_track`, `remove_track`, then `offer()` again, `accept` the
answer, and only then change the description again. `send_audio`, `send_video` and `forward` return `false` until the peer has accepted the
track. Lines never move: a removed track's line goes to the next one of its kind, once the peer has answered an offer in which the
line is empty. The answering side answers every offer anew;
`incoming()` lists what the peer sends by its latest one.

For a server in the middle:

- `p.forward(track, packet, payload, now)` sends a `PeerPacket` of another connection on: see `rtp`.
- `PeerAction.KeyFrame { track }` says that the peer needs a key frame (PLI or FIR), `p.ask_key_frame(line)` asks it for one,
  `PeerAction.Bye { line }` says that a track is paused or over.
- `PeerConfig.listens` never goes to an address that the peer names, only to where its signed checks come from. `p.ufrag()` and
  `p.knows(address)` are for many connections on one socket. [`sfu`](../sfu) uses all of this.

## Not included

ICE restart from this level, an offer from the side that answered first, other codecs, simulcast, bandwidth estimation, reassembling
video frames.

## Demo and checks

`webrtcdemo offer [video] [data]` prints a description as one base64 line and reads the other side's from stdin; `webrtcdemo answer [video]
[data]` does the reverse. Two of them can call each other.

`./check.sh` runs the tests and twelve calls with pion/webrtc: both roles, with and without video, over each SRTP profile. Eight of them
also open data channels from both ends: a 300 KB message, text, empty messages, a channel without resends. Browsers were not tried.

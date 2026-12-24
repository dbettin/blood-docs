# sctp

SCTP and WebRTC data channels without I/O: packets and the time go in, packets, events and a timer come out. In WebRTC every packet
travels in a DTLS record, and [`webrtc`](../webrtc) connects the two; use this package alone if you bring your own transport. It has no
encryption of its own.

> Experimental and unaudited, like the rest of this repository.

## Usage

```blood
let h = sctp.Channels.new(sctp.SctpConfig {}, random_32)
let chat = h.open("chat", sctp.ChannelOptions {}, now)
h.start(we_are_the_dtls_client, peer_max_message_size, now)               // both sides call it once DTLS is connected

while h.poll_transmit() is .Some(packet) { /* into a DTLS record */ }     // after every call below
h.feed(packet, now)                                                       // out of a DTLS record
h.on_timeout(now)                                                         // when h.next_timeout() comes
while h.poll_event() is .Some(e) {
    match move e {
        .Open { channel, incoming } => { h.send_text(channel, "hello", now)? }
        .Message { channel, text, data } => { /* */ }
        .Low { channel } => { /* buffered fell to the level given to set_low */ }
        .Closed { channel } => { /* */ }
        .Ended { why } => { /* the association is over */ }
    }
}
```

`ChannelOptions` has `ordered`, `max_retransmits`, `lifetime_ms`, `protocol` and `negotiated` (a stream both sides agreed on by other
means). `h.buffered(channel)` is what the peer has not confirmed yet: `send_*` never refuses for lack of room, so look at it first. `h.held()` is
the same for all channels, with what it costs to keep each piece.
`h.close(channel, now)` delivers what was sent and then closes both directions.

`SctpConn` underneath is the association by itself: `connect`, `feed`, `send(stream, ppid, bytes, how, now)`, `reset(stream)`,
`shutdown`, `abort`.

## Compared with pion/sctp and pion/datachannel

| | pion | here |
|---|---|---|
| Setup by either side or by both at once | yes | yes |
| Fragments, reordering, repeats, a zero window | yes | yes |
| Resending by timer and after three reports, slow start, congestion avoidance | yes | yes |
| Partial reliability (RFC 3758): by resends or lifetime | yes | yes |
| Closing streams (RFC 6525) and using them again | yes | yes |
| Heartbeats, shutdown, abort | yes | yes |
| Opening channels in band (RFC 8832) or by agreement | yes | yes |
| Messages longer than a limit you set | an error for the reader | the association ends |
| A peer that starts over on a live association | yes | no: over DTLS it would shake hands anew |
| Interleaving (RFC 8260), zero checksum (RFC 9653), RACK | yes | no |
| Path MTU discovery | no | no: 1163 bytes a packet, 1200 with DTLS |
| Several addresses, authenticated chunks, stream priorities | no | no |

What a peer can make this side keep is bounded: a fragment or a message counts for its bytes and 64 more, and past twice the window and
the longest message the association ends. It also ends when fragments make no message or a sequence number comes twice. When the peer
cannot close streams (RFC 6525), closing a channel is local and its stream is not used again.

A channel's number is never used again, and a closed channel keeps its label in memory: a peer that opens and closes channels for ever
makes that list grow.

## Checks

`./check.sh [repeats]` runs the tests, among them 300 associations with damaged packets and a file of hostile ones, and then `drive` against pion/sctp 1.12.0 and
pion/datachannel 1.6.3 over UDP. In every one of the seven runs each side opens five channels (reliable, unordered, no resends, two resends, 200 ms),
sends messages from 4 bytes to 1 MB, checks the echo byte by byte and closes them. The runs lose, repeat, delay and damage up to 5% of
the packets both ways, and end with a shutdown or an abort. Reliable channels must return everything, ordered ones must keep the order.
The channels that may lose messages must not repeat, damage or reorder them, and must return at least four in five when nothing is lost on purpose.

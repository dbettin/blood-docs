# livekit

The LiveKit signaling messages a participant needs to join a room, publish a microphone or a camera, and subscribe: encoding and decoding
of the protobuf that travels in WebSocket frames. No I/O; the WebSocket is yours.

```blood
let url = livekit.lk_signal_url("wss://example.com", true)      // the token goes into the Authorization header
match livekit.LkMessage.decode(frame)? {
    .Join { join } => ...                                       // ICE servers, other participants, ping interval
    .Offer { sdp } => ...                                       // rtp.sdp_answer, then livekit.lk_answer
    .Trickle { init, target } => ...
    _ => ...
}
```

Outgoing: `lk_offer`, `lk_answer`, `lk_trickle_request`, `lk_add_track`, `lk_leave`, `lk_ping`. Unknown fields and messages are skipped.

Not included: tokens (JWT), data packets, room and participant metadata, mute, quality and subscription settings, reconnecting, the
server API.

`./check.sh` compares 12,000 random messages with github.com/livekit/protocol 1.54.1, whole and cut short.

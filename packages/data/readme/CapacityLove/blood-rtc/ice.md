# ice

An ICE agent with STUN and TURN clients for WebRTC, written in Blood and targeting Blood 0.0.22. It is a state machine
without I/O: sockets, the clock, DNS, TCP and TLS belong to the driver. For a working driver, see `drive/src/main.blood`.

## Usage

1. `IceAgent.new(cfg, seed, now)`: `seed` is 32 random bytes from the OS, unique per call.
2. `add_socket` for every UDP socket, then `add_server` for every `iceServers` entry (`IceUrl.parse` parses the URL, the
   driver resolves the name), then `gather_done`.
3. `set_remote` and `add_remote` as signaling arrives. `IceRemoteSet.Restarted` means the peer restarted ICE: send it the
   new `ufrag()` and `pwd()`.
4. After every call, drain the actions: `while agent.take() is .Some(x)`. Answer `Ask` with `allow`; nothing is sent to that
   address before then. `Connect` means connect over TCP, plus TLS when `tls` is set, then call `conn_up` or `conn_down`.
5. Call `tick` when `next_at()` comes.
6. Packets: `datagram` for UDP, `stream_in` and `stream_next` for connections. `Media { from, to }` is the DTLS or SRTP bytes
   inside the same packet. To send, call `send_media`: when `framed`, send `out`, otherwise the `payload` itself. There is no
   per-packet allocation.
7. `close` releases TURN allocations; the remaining actions still have to be drained and sent.

The agent does not raise `Ask` for the address of a TURN or STUN server itself: the application vets it before `add_server`.

## Supported

- Both roles, role conflict (487), an ICE-lite peer, trickle, restart from either side.
- Host, srflx and relay candidates; peer prflx; active TCP to a passive candidate (RFC 6544, RFC 4571 framing).
- Regular nomination, accepting aggressive nomination, switching pairs, consent (RFC 7675), RTT of the selected pair.
- TURN over UDP, TCP and TLS: allocation, refreshes, permissions, channels, Send/Data, 401 and 438.
- Limits: 64 peer candidates, 200 pairs, 1 MB of unparsed stream.

## Not supported

- `stuns:`, TURN over DTLS, the 300 redirect, requesting an IPv6 relay address, TCP allocations (RFC 6062).
- Accepting TCP connections, mDNS, a second component (separate RTCP), renomination.
- Reconnecting a selected TCP pair that dropped: this takes an ICE restart.

## Testing

One command, on Linux with Blood 0.0.22, Go 1.26, and two IPv4 addresses and one IPv6 address besides loopback:

    sh oracle/run.sh              # check, test, lint and 27 live scenarios against pion, about a minute
    sh oracle/run.sh relay        # only scenarios whose name contains this
    sh oracle/run.sh bench        # connect time and CPU, about 4 minutes

It uses ports 23000–23999; do not run two at once. In most scenarios 3000 packets go from pion to the agent and back, and the
returned bytes are compared. `ICE_SHOW=1` prints both sides' events.

Not verified:
- real TLS to `turns:`: the test driver connects over plain TCP, only the `tls` flag and the name are checked;
- a real NAT and third-party servers: STUN and TURN here run on pion/turn, the NAT is a small proxy;
- LiveKit and browsers;
- an hour of TURN operation is tested only with a made-up clock in a unit test.

## Differences from pion

- `Disconnected` and `Failed` happen exactly on time; pion looks every 2 s and is late.
- After 30 s without answers to checks the agent goes silent, even if data is still arriving (RFC 7675).
- First checks of pairs go out 20 ms apart instead of in a batch every 200 ms. The best ready pair is nominated at once.
- `relay_only` also disables active TCP; pion still connects.
- Local active TCP candidates are not signaled.
- srflx does not form pairs of its own: its checks leave from the same socket as host.
- The controlled side accepts a lower-priority pair if the selected one has been silent for more than 5 s.
- During a restart, data uses the old path until a new pair is selected.

`blood-lint.json` turns off two lints: `large_copy_struct` (parsed structs are copied on purpose, without allocations) and
`silent_try_discard` (removal from a `Vec` at an index that was just found).

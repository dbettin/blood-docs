# rtp: RTP, SRTP, RTCP and SDP for WebRTC in Blood

Targets Blood 0.0.22. A sans-I/O state machine: packets, `now_ns` and wall-clock time go in, ready-to-send packets and counters come out.

```blood
let s = rtp.RtpSession.new("cname", random_u32)
let mic = s.add_sender(rtp.RtpSender.new(ssrc, rtp.SDP_OPUS, 48000, random_u16, random_u32, false))
let offer = rtp.sdp_offer(local, [rtp.SdpSend { video: false, dir: .SendRecv, stream, track, ssrc }]).text()
let answer = rtp.sdp_parse(answer_text)?               // answer.peer(): ufrag, pwd, fingerprints, setup; m.candidates are for ICE
s.set_remote(answer, false)                            // and again for every repeated offer
s.set_keys(profile, material, we_are_dtls_client, now) // client_key | server_key | client_salt | server_salt
s.audio(mic, opus_frame, 960, now, mut out)            // appends one packet to out
s.receive(packet, now, mut plain)                      // Media { track, header } | Control | Dropped
if now >= s.next_deadline() { s.poll(now, unix_ns, mut out, mut ends) }
```
A LiveKit subscriber calls `rtp.sdp_answer(local, offer, video)` and `rtp.sdp_offer_tracks(offer, video)` for every offer.
Below the session are parts usable on their own: `Srtp`, `RtpSender`, `RtpReceiver`, `RtpDemux`, `rtp_parse`, `rtcp_parse`.

## What it does
- RTP: CSRC, one-byte and two-byte extensions, padding. Opus is one frame per packet; VP8 is split to 1200 bytes with a PictureID.
- SRTP and SRTCP: AES_CM_128_HMAC_SHA1_80, AEAD_AES_128_GCM and AEAD_AES_256_GCM, up to 4096 SSRCs per key, a replay window of 128, as wide as the search for lost packets. AES keys are
  expanded once per connection, and no memory is allocated per packet. The result is appended to `out` rather than written in place:
  the std AEAD does not allow reading and writing the same buffer.
- RTCP: parses SR, RR, BYE, PLI, FIR, NACK, REMB, TWCC; sends SR and RR every second, NACK every 100 ms.
- Passes packets of someone else's track on as its own (`forward`): new SSRC, payload type, numbers and timestamps shifted by a constant,
  gaps and late packets kept, no number used twice, NACKs answered from its own history. For a server between participants.
- Track counters: packets, bytes, loss, jitter.
- Ends a track and reuses its line and its place (`replace_sender`, `SdpSend.dir: .Inactive`), asks for a key frame (`ask_key_frame`).
- SDP: offers for a call and a publisher, repeated offers whose lines stay in place (`data_at`), a subscriber's answer to any `m=`, an answer that also sends tracks, parsing of other implementations' descriptions.

## What it does not do
- Codecs other than Opus and VP8, simulcast, RTX, FEC, RED, TWCC, encrypted headers, MKI.
- Change the sender's payload type if the answer picks another number: pion and aiortc repeat ours.
- Reassemble VP8 frames from packets: received video is only counted, and its packets are handed over as they are.

## Design choices
- **TWCC and REMB are not offered.** Without `transport-cc` in the answer the server expects no feedback. The price is that it does not
  estimate the bandwidth towards us.
- **NACK for audio is neither requested nor promised**, as in pion. The camera resends packets from a 128-packet history, each at
  most every 50 ms and no more bytes than it sent; we send NACKs for incoming video ourselves.
- **RRs go one per packet and without SDES.** A pion server drops the whole compound packet if one of the tracks in it is already closed.
- **A rejection is `m=video 0 … 0` without rtpmap**, as in pion. With an rtpmap a LiveKit server (v1.14.1, `DownTrack.Bind`) would decide
  that the codec suits us and send video.
- **Offer GCM (0x0008, 0x0007) first in DTLS.** std has no AES-CTR with an arbitrary counter, so AES-CM runs on a software copy of the std AES
  (`src/aes.blood`), while GCM uses the CPU's AES instructions.
- **A line without a track is offered as `recvonly`**, not `inactive`; the answer makes it inactive. pion 4.2 as the answering side stops its
  receiver again at every offer that says `inactive`, and then hears nothing when the line gets a new track.
- DTLS roles: our offer (`actpass`) is usually answered with `active`, which makes us the server; when we answer, we are `active`, the client.

## Differences from pion
- Offer: no `a=cryptex`, `transport-cc` or simulcast extensions; it does have `a=ice-options:trickle` and `sdes:mid`.
- A rejected `m=` also carries `a=mid` and `a=inactive`.
- Unencrypted SRTCP (E=0) is dropped. The retransmission history is 128 packets against 1024, the loss search window 128 against 512.

Jitter also survives the RTP timestamp wrapping past 2^32, where a counter that subtracts absolute timestamps jumps.

## Verification
`AIORTC_PYTHON=/path/to/venv/bin/python ./check.sh` runs check, lint, tests, 1.6 million packets (some of them corrupted) and 800 thousand
corrupted descriptions, a comparison with pion and aiortc over UDP 127.0.0.1:24000–24999, and a benchmark. It needs Blood, Go and, for the
aiortc part, a Python with aiortc installed; without `AIORTC_PYTHON` that part is skipped. `drive/` is the Blood program that `oracle/` controls.

ICE and DTLS in these checks come from pion. Calls with all three layers written in Blood are checked in [`webrtc`](../webrtc). A real
LiveKit server is not part of the checks.

# phonehome.sdp: SDP endpoint profile

For a trusted tagged release, use this command inside the [setup guide's local-only subshell](../../docs/getting-started.md):
`blood pkg add "file://$PHONEHOME" --tag "$tag" --path pkg/sdp --name phonehome.sdp`.

`phonehome.sdp.parse(body)` returns a `std.sys.SocketAddr`. `serialize(addr)` builds a minimal sendrecv description for one active IPv4 audio stream.

16,384 bytes, v=0, CRLF, one c=IN IP4 address and one m=audio port using RTP/AVP 0. Unrelated attributes are not retained. The result is a destination, not a validated session or permission to send.

## Line endings in the Phonehome profile

This profile requires CRLF between lines. The final line may omit its terminator. After the
required `v=0\r\n` prefix, a bare CR or LF is rejected as `UnsupportedMedia`,
even in a field the extractor would otherwise ignore.

## Errors

InvalidAddress, InvalidPort, UnsupportedMedia, MissingMedia, DuplicateConnection, TooLarge or InvalidVersion.

[Minimal standalone program](../../tests/isolated/sdp.blood) and [protocol reference: RFC 8866](https://www.rfc-editor.org/rfc/rfc8866).
Inputs are borrowed; outputs are owned. Calls maintain no shared state and
require no host services, so independent callers need no library-level lock.
The caller owns I/O, concurrency and resource limits.

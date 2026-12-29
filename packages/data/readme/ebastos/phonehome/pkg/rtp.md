# phonehome.rtp: RTP v2 packets

For a trusted tagged release, use this command inside the [setup guide's local-only subshell](../../docs/getting-started.md):
`blood pkg add "file://$PHONEHOME" --tag "$tag" --path pkg/rtp --name phonehome.rtp`.

`phonehome.rtp.parse(bytes)` returns a `Packet` containing `header` and raw `payload`. `serialize(header, payload)` returns `std.bytes.Bytes`. Header fields: marker, payload_type, seq, stamp, source. Sources default to empty and padding to zero.

The former separate extension_profile and extension fields are now one
`extension: Option<Extension>` (RFC 3550 §5.3.1). Use `.None` (default)
for no extension or `.Some(Extension { profile: 48862, data: [] })` for
a present, zero-word extension. Data length must be a multiple of four.

65,535 bytes, 7-bit payload type, up to 15 CSRCs, opaque 32-bit-aligned extension, normalized padding. The application handles wraparound and codec selection.

Error: Truncated, InvalidVersion, InvalidPayloadType, TooManySources, InvalidExtension, InvalidPadding or TooLarge.

[Minimal standalone program](../../tests/isolated/rtp.blood) and [protocol reference: RFC 3550](https://www.rfc-editor.org/rfc/rfc3550).
Inputs are borrowed; outputs are owned. Calls maintain no shared state and
require no host services, so independent callers need no library-level lock.
The caller owns I/O, concurrency and resource limits.

# phonehome.sip: SIP datagrams

For a trusted tagged release, use this command inside the [setup guide's local-only subshell](../../docs/getting-started.md):
`blood pkg add "file://$PHONEHOME" --tag "$tag" --path pkg/sip --name phonehome.sip`.

Parse one complete UTF-8 message with `phonehome.sip.parse(wire)` and write a `Message` with `serialize(msg)`. Required fields: start, via, sender, recipient, call_id and cseq. Optional fields: contact, content_type, max_forwards and body. Supply Max-Forwards for requests. A body needs Content-Type. Content-Length is computed in bytes.

65,535 bytes, 64 single-value headers, CRLF, explicit decimal Content-Length. Only the modeled headers survive parsing. Header names are case-insensitive; compact names, multiple Via fields, folding and streams are not supported. Not suitable for forwarding arbitrary messages.

Migration: replace a string start line with a `StartLine` (RFC 3261 §7):
`.Request { method: "INVITE", target: "sip:b@host" }` or
`.Response { status: 200, reason: "OK" }`. The request method must match
CSeq. Status is 100 through 699; reason phrase spacing is preserved.
Replace string CSeq with `Sequence { number: 1, method: "INVITE" }`
(RFC 3261 §20.16, range 0 through 2147483647). Max-Forwards is now
`Option<u8>` (§20.22): `.None` omits it, `.Some(0)` emits zero.
Both numbers serialize in decimal without leading zeros.

The 65,535-byte limit applies independently to input and normalized output.
Serialization adds a space after each header colon. A near-limit input
without those spaces can parse successfully but serialize as `TooLarge`.

Error: TooLarge, TooManyHeaders, Incomplete, InvalidStart, InvalidHeader, MissingHeader, DuplicateHeader, InvalidLength or InvalidSequence.

[Minimal standalone program](../../tests/isolated/sip.blood) and [protocol reference: RFC 3261](https://www.rfc-editor.org/rfc/rfc3261).
Inputs are borrowed; outputs are owned. Calls maintain no shared state and
require no host services, so independent callers need no library-level lock.
The caller owns I/O, concurrency and resource limits.

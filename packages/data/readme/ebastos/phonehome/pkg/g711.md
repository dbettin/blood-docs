# phonehome.g711: G.711 samples

For a trusted tagged release, use this command inside the [setup guide's local-only subshell](../../docs/getting-started.md):
`blood pkg add "file://$PHONEHOME" --tag "$tag" --path pkg/g711 --name phonehome.g711`.

`phonehome.g711.encode(i16)` and `decode(u8)` convert mu-law. `encode_alaw` and `decode_alaw` convert A-law. `encode_frame([i16])` and `decode_frame([u8])` are mu-law only.

Scalar functions allocate no buffers. Frame helpers allocate one output element per input element. Bound frame sizes at the application boundary. No sampling-rate conversion.

No protocol errors: every signed PCM16 sample and every octet has a defined conversion. Compression is lossy.

[Minimal standalone program](../../tests/isolated/g711.blood) and [protocol reference: ITU-T G.711](https://www.itu.int/rec/T-REC-G.711).
Inputs are borrowed; outputs are owned. Calls maintain no shared state and
require no host services, so independent callers need no library-level lock.
The caller owns I/O, concurrency and resource limits.

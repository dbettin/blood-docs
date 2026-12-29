<div align="center">

<img src="docs/assets/octet.svg" alt="Octet" width="296">

**Read and write binary formats in [Blood](https://blood-lang.org).**

[Get started](#get-started) · [Examples](#examples) · [MIT license](LICENSE)

</div>

A PNG chunk has four fields. You supply two: the chunk type and its data.
Octet fills in the length and CRC when you write, and checks both when you read.

## Get started

With [Blood 0.0.26](https://github.com/anomalyco/blood/releases/tag/v0.0.26), run:

```sh
blood new hello && cd hello
blood pkg add github:SilentBless/octet@v0.1.0 --path pkg/octet
```

Paste this at the end of `main.blood` and run `blood test`.

```rust
@derive(octet.Layout)
@octet.be
service Chunk {
    @octet.length_of(data, limit: 2147483647) fn length() -> u32
    fn kind() -> [u8; 4]
    fn data() -> [u8]
    @octet.over(kind, data, using: octet.crc32) fn crc() -> u32
}

test "a one-letter edit breaks the CRC" {
    let buf = [0u8; 22]
    let _ = Chunk.write(mut buf, kind: b"tEXt", data: b"Title\x00Cats")?
    let chunk = Chunk.view(buf)?
    assert chunk.length() == 10
    assert std.slice.eq(chunk.data(), b"Title\x00Cats")

    buf[14] = 'B' // Cats → Bats
    assert (try Chunk.view(buf)) is .Err(.Mismatch { at: 18, .. })
}
```

The test passes. The title still fits, but the CRC at byte 18 belongs to *Cats*.

`Chunk.view` expects exactly one chunk. For a sequence, `Chunk.read` returns the first chunk and the remaining bytes. Both borrow the input.
Run `blood show --expanded hello.Chunk` to see the code Blood generated.

## Examples

Run these from the root of this repository.

**[Write a PNG](examples/png.blood).** The O in Octet is eight pixels wide. Each row fits in one byte.

```sh
blood run examples.png.main > octet.png
```

**[Read an S3 Select response](examples/s3.blood).** The [sample](examples/select.events) splits the `í` in *Reykjavík* across two events. The program checks both CRCs on each message and prints the CSV intact.

```sh
blood run examples.s3.main < examples/select.events
```

For bit fields, nested messages and variable-length integers, see the [wire tests](tests/wire). Run them with `make check`.

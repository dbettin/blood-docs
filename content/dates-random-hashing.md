---
title: Dates, random numbers and hashing
description: You can work with dates, random numbers, hashes and compressed data using only std, which comes with the compiler.
---

The examples use the most common calls, and the [reference](std) has the rest.

## Dates and times

| Type | Holds |
|---|---|
| `std.time.Timestamp` | A point in time |
| `std.time.Duration` | A length of time, in nanoseconds |
| `std.time.Date` | A calendar date |

To show a timestamp to people, call `std.time.utc(t)`. It returns a `DateTime` with the year, month, day and time of day, which `format_civil` formats with `strftime`-style directives:

```blood
test "dates and times" {
    let t = std.time.parse_rfc3339("2026-12-26T23:01:40Z")?
    let d = std.time.utc(t)
    assert std.time.format_civil(d, "%a %e %b %Y, %H:%M") == "Sat 26 Dec 2026, 23:01"
    let due = std.time.add_months(std.time.date(2027, 1, 31)?, 1)
    assert std.time.format_date(due) == "2027-02-28"
    assert std.time.weekday(due) is .Sun
    let later = std.time.add(t, std.time.seconds(90))?
    assert std.time.format_rfc3339(later) == "2026-12-26T23:03:10Z"
    assert std.time.between(t, later) == std.time.seconds(90)
}
```

To print a `Duration` as seconds with a fraction, `std.time.Duration.to_seconds_f64(d)` turns 1,500 ms into `1.5`. It's new in 0.0.29.

`add_months` clamps to the end of a shorter month, so January 31 plus a month is February 28. `std.time.date` fails with `std.Malformed` for a day the month doesn't have. `format_civil` accepts `%Y %y %m %d %e %H %M %S %N %a %A %b %B %F %T` and `%%`.

The current time comes from the `std.sys.Clock` service. Like any [service](effects), a function lists it in `needs` and its caller provides it. That's how a test can swap in a fake clock.

| Function | Returns |
|---|---|
| `std.sys.Clock.now()` | Nanoseconds on a clock that never goes backwards. |
| `std.sys.Clock.wall()` | The date and time, as a `Timestamp`. |
| `std.time.local(t)` | The time in the machine's time zone. |

For other zones, add the [`time`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/pkg/time) package.

To measure how long something took, start a `Timer`. It reads the `Clock` service, so a test that provides `std.sys.Clock.Test` can move the time forward itself:

```blood
test "time a piece of work" {
    provide { std.sys.Clock.Test } {
        let timer = std.time.Timer.start()
        std.sys.Clock.Test.advance(std.time.millis(250))
        assert timer.elapsed_ms() == 250
    }
}
```

## Random numbers and IDs

For simulations and games, where the same seed should give the same numbers, make a fast generator with `std.rand.seeded(seed)`.

`std.rand.below(n)` is different. It draws from the `std.sys.Random` service, which reads the operating system's random source. In a test, provide `std.sys.Random.Fixed` to get the same bytes every run:

```blood
test "random numbers" {
    let rng = std.rand.seeded(7)
    let roll = rng.range_u64(1, 7)
    assert roll >= 1 && roll < 7
    let deck: Vec<u64> = [1, 2, 3, 4, 5]
    rng.shuffle(mut deck)
    assert deck.len() == 5
    provide { std.sys.Random.Fixed } {
        assert std.rand.below(100)? < 100
    }
}
```

Don't use a seeded `Rng` for keys or tokens, or for anything else an attacker shouldn't be able to guess. Use `std.sys.Random.bytes(n)` for those.

`std.Uuid.v4()` makes a random UUID. `std.Uuid.v7()` makes one that sorts by creation time, which is handy for database keys. Call `text()` for the usual 36-character form; `std.Uuid.parse` reads that form back:

```blood
test "ids" {
    provide { std.sys.Random.Live, std.sys.Clock.Live } {
        let id = std.Uuid.v7()?
        assert id.text().len() == 36
    }
}
```

## Hashes and checksums

```blood
test "hashes" {
    let data = std.bytes.of_str("abc")
    assert std.enc.hex_32(std.hash.blake3(data)) == "6437b3ac38465133ffb63b75273a8db548c558465d79db03fd359c6cd5bd9d85"
    assert std.enc.hex_32(std.crypto.sha256(data)) == "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad"
    assert std.hash.crc32c(data) == 0x364b3fb7
    let mac = std.crypto.hmac_sha256("key", data)
    assert std.crypto.ct_eq(mac, std.crypto.hmac_sha256("key", data))
}
```

| Need | Use |
|---|---|
| A fast hash for a cache key or a file's identity | `std.hash.blake3`, or `std.hash.Blake3.new()` with `update` and `finish` for a stream |
| A checksum to catch corruption | `std.hash.crc32c`, or `std.hash.xxh64(data, seed)` |
| A standard digest another system checks | `std.crypto.sha256`, `sha384`, `sha512`, `sha1`, `md5` |
| A signature over a message with a shared key | `std.crypto.hmac_sha256(key, data)` |
| Comparing secrets | `std.crypto.ct_eq`, which takes the same time wherever the bytes differ |
| Passwords | `std.crypto.argon2id(password, salt, ...)`, or `scrypt` and `pbkdf2_hmac_sha256` |
| Encryption and public-key signatures | `std.crypto.chacha20_poly1305_seal` and `aes_gcm_seal`, `ed25519_sign` and `ed25519_verify` |

Don't rely on Blood's cryptography in production, because it hasn't been audited. That includes BLAKE3 in `std.hash`.

`std.Hash` is something else: it's the trait `Map` uses. You derive it with `@derive(Hash)`, and `Map` chooses the hash function.

## Base64 and hex

```blood
test "encodings" {
    let bytes = std.bytes.of_str("hi!")
    assert std.enc.base64_str(bytes, .Standard) == "aGkh"
    assert std.enc.base64_decode_vec("aGkh", .Standard)? == bytes
    assert std.enc.hex_str(bytes) == "686921"
    assert std.enc.hex_decode_vec("686921")? == bytes
}
```

Base64 comes in four variants: `.Standard`, `.StandardNoPad`, `.Url` and `.UrlNoPad`. Base32 works the same way, with `base32_str`. When decoding fails, you get `std.Malformed`.

For URLs, `std.url` has the parser, and `std.enc.push_percent_decode_lossy` decodes one percent-encoded component.

## Big integers

`std.bigint.BigInt` is a whole number of any size. Its operations are methods, because Blood has no operator overloading:

```blood
test "big integers" {
    let x = std.bigint.BigInt.parse("123456789012345678901234567890")?
    assert x.mul(x).to_str() == "15241578753238836750495351562536198787501905199875019052100"
    assert std.bigint.BigInt.from_u64(2).pow(100).to_str() == "1267650600228229401496703205376"
}
```

Besides `mul` and `pow` it has `add`, `sub`, `div_rem`, `shl`, the bit operations, `parse_radix` and `to_str_radix`. `to_u64_checked` gets a plain number back.

For exact decimals such as money, use the [`decimal`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/pkg/decimal) package. For fractions there's [`rational`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/pkg/rational).

## Compression

`std.compress` has gzip, Deflate and Zstandard. Every `decompress` takes the largest output you'll accept, so a small malicious input can't fill your memory:

```blood
test "compression" {
    let text = std.bytes.of_str("blood blood blood blood blood blood blood blood")
    let packed = std.compress.zstd.compress(text)
    assert packed.len() < text.len()
    assert std.compress.zstd.decompress(packed, 1024)? == text
}
```

`std.compress.gzip` has the same two calls. In `std.compress.deflate` they're called `deflate` and `inflate_raw`, and `deflate_zlib` is there for the zlib wrapper. LZ4, xz, Snappy, zip and tar are [packages](batteries#compression-and-archives).

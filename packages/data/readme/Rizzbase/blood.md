# Rizzbase for Blood

Build your backend. Own your database.

Experimental eighth Rizzbase SDK, for the Blood programming language. One encrypted `.rizz` file on the device. No server, no account.

> Blood is early pre-alpha, will change without backward compatibility before 1.0, and its cryptography is unaudited. This SDK is experimental and must not be used in production. It is published on GitHub only. There is no Blood package registry release.

## Format

Exact Rizzbase V1 format, shared with the Go engine and the other SDKs:

- Brainrot text encoding
- AES 256 GCM
- PBKDF2 HMAC SHA256, 600000 iterations
- 16 byte salt, 12 byte nonce
- 36 byte header as additional authenticated data
- 64 MiB file limit
- Sync extension projects are rejected, never silently discarded

## Example

```blood
namespace app

pub fn main() -> u8 needs { std.sys.Host } {
    provide { std.sys.Host } {
        let db = rizzbase.Database.create("notes.rizz", "correct horse", "Notes")?
        let lobby = db.create_lobby("main")?
        db.insert(lobby, "one", std.json.Value.parse("{\"title\":\"first\"}")?)?
        db.save()?
    }
    0
}
```

The API mirrors the Flutter SDK: create, open, save, create lobby, list lobbies, delete lobby, insert, put, get, list, delete, export sealed bytes, import sealed bytes, write mirror, verify mirror and read mirror manifest. Documents are `std.json.Value`.

## Honest limits

- Verified with Blood 0.0.20 on 23 December 2026: `blood check` passed, `blood test` passed 3 of 3, and `blood lint` reported 0 findings. Blood remains pre-alpha, so future compiler releases may break this SDK.
- No registry package, no production claim, no independent audit.
- Weak passphrases can still be guessed offline by anyone holding the file.
- Encryption hides contents, not existence, approximate size or timing.
- No cloud, sync, advanced query, relations, time series or Studio integration in this first Blood pass.

## Develop

Install Blood from https://github.com/anomalyco/blood, then run:

```sh
blood test
blood check
blood lint
```

MIT licence.

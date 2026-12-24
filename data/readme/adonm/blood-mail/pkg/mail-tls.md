# blood-mail

Pure-[Blood](https://github.com/anomalyco/blood) (zero `unsafe`, zero FFI) modular email & Delta Chat workspace: RFC 5322/MIME/Autocrypt, TLS 1.3 mail transport, IMAP4rev1 + `IDLE`, SMTPS, and a complete Delta Chat / Chatmail client built on [`blood-openpgp`](https://github.com/adonm/blood-openpgp).

## Workspace Packages

| Directory | Package | Capabilities | Runtime Deps | Scope |
|---|---|---|---|---|
| `pkg/mime` | `mime` | `[]` | none | RFC 5322 headers, RFC 2047, Quoted-Printable, multipart MIME parser/builder, Autocrypt header codec, UTC RFC 2822 dates |
| `pkg/mail-tls` | `mail_tls` | `[.Clock, .Fs, .Net, .Random]` | `tls`, `tls.io` | Non-blocking TLS 1.3 client stream with buffered line/exact reads and `std.sys.Poll` deadlines |
| `pkg/imap` | `imap` | `[.Clock, .Fs, .Net, .Random]` | `mail_tls` | IMAP4rev1 client (`LOGIN`, `SELECT`, `UID SEARCH/FETCH/STORE`, `NOOP`, `IDLE`) |
| `pkg/smtp` | `smtp` | `[.Clock, .Fs, .Net, .Random]` | `mail_tls` | Implicit-TLS SMTP client (`EHLO`, `AUTH PLAIN`, `MAIL/RCPT/DATA`, RFC 5321 dot-stuffing) |
| `pkg/deltachat` | `deltachat` | `[.Clock, .Fs, .Net, .Random, .Stdio]` | `mime`, `mail_tls`, `imap`, `smtp`, `openpgp`, `bsqlite` | PGP/MIME + Memory Hole, Chatmail `/new`, SecureJoin 1:1 QR & handshake, `bsqlite` WAL store + legacy `dc.db` migration |

## Usage

Import any individual package directly via `--path`:

```sh
blood pkg add github:adonm/blood-mail@v0.1.0 --path pkg/mime
blood pkg add github:adonm/blood-mail@v0.1.0 --path pkg/imap --caps Clock,Fs,Net,Random
blood pkg add github:adonm/blood-mail@v0.1.0 --path pkg/smtp --caps Clock,Fs,Net,Random
blood pkg add github:adonm/blood-mail@v0.1.0 --path pkg/deltachat --caps Clock,Fs,Net,Random,Stdio
```

Or in `package.blood`:

```blood
deps: [
    Dep {
        name: "deltachat"
        source: .Git { url: "https://github.com/adonm/blood-mail.git", tag: "v0.1.0", path: "pkg/deltachat" }
        caps: [.Clock, .Fs, .Net, .Random, .Stdio]
    }
]
```

## Development

```sh
blood pkg fetch
blood check --all-errors
blood lint pkg
BLOOD_TEST_VM=1 blood test pkg/mime
blood test --engine native pkg/mime pkg/imap pkg/smtp pkg/deltachat
```

## License

Apache-2.0 — see [LICENSE](LICENSE).

# hemogram

An experimental Telegram client library (MTProto 2.0, API layer 237) written in
[Blood](https://blood-lang.org), modelled on [grammers](https://codeberg.org/Lonami/grammers).
Built with Blood 0.0.19. It has no dependencies beyond Blood's standard library.

**Do not trust it with an account you care about.** The cryptography is unaudited, and the AES
implementation uses lookup tables, so it is not constant-time.

## Install

```sh
blood pkg add github:AmanoTeam/hemogram@v0.1.0 --caps Clock,Env,Fs,Net,Random,Stdio,Tty
blood pkg lock
```

`--caps` is what the library may use; Blood gives a dependency no access unless you list it.

## A bot

```
namespace echo

layer Echo: hemogram.Handlers needs { hemogram.Online } {
    fn on_message(mut app: hemogram.Client, m: hemogram.Message) fails { hemogram.Error } {
        if m.is_private() { app.reply(m, m.text)? }
    }
}

pub fn main() -> u8 needs { hemogram.Online } { provide { Echo } { hemogram.run("echo") } }
```

`run` signs in, keeps the session in `echo.session`, reconnects when the network drops, and prints
a handler's failures instead of stopping. The other handlers are `on_edited`, `on_callback`,
`on_deleted` and `on_update`.

## A script

```
pub fn main() needs { hemogram.Online } fails { hemogram.Error } {
    let app = hemogram.start("my_account")?
    defer app.stop()
    let sent = app.send_message("me", "hi", silent: true)?
    app.edit(sent, "hi again")?
}
```

Credentials come from `TG_API_ID`, `TG_API_HASH` (from <https://my.telegram.org>) and
`TG_BOT_TOKEN`, or from labelled arguments: `hemogram.start("x", api_id: 1, api_hash: "...")`.
Without a bot token, the first run asks for a phone number, code and password.

A session file gives full access to the account. It is written with mode 0600.

## Coming from Pyrogram

| Pyrogram | hemogram |
| --- | --- |
| `Client("x", api_id, api_hash)`, `app.start()` | `hemogram.start("x", api_id: .., api_hash: "..")?` |
| `app.run()` | `hemogram.run("x")` |
| `@app.on_message(filters.private)` | `fn on_message` in a `Handlers` layer, with `if m.is_private()` |
| `filters.command("start")` | `m.is_command("start")`, `m.args()` |
| `app.send_message("me", "hi")` | `app.send_message("me", "hi")?` |
| `message.reply("hi")` | `app.reply(m, "hi")?` |
| `message.edit("hi")`, `.delete()`, `.forward(to)` | `app.edit(m, "hi")?`, `app.delete(m)?`, `app.forward(m, to)?` |
| `query.answer("ok")` | `app.answer(q, "ok")?` |
| `app.invoke(functions.help.GetConfig())` | `hemogram.tl.fns.help.GetConfig {}.send(mut app)?` |

Handlers are not decorators because Blood cannot store closures. An id written as a literal needs
its type: `app.send_message(200i64, "hi")?`.

## The raw API

Every method in the schema is a struct in `hemogram.tl.fns` with a typed `send`. Constructors are in
`hemogram.tl.types`, and the enums that group them in `hemogram.tl.enums`. Fields holding one of nine large
types, such as `MessageMedia` and `Update`, are stored as `hemogram.tl.Raw`; decode them with
`hemogram.tl.enums.MessageMedia.from_raw(raw)`. The comment on `hemogram.tl.Raw` explains why.

`blood build hemogram.examples.ping.main -o ping --opt z && ./ping --test` checks the connection without
an account.

## Binary size

Build with `--opt z` for the smallest binary: the echo bot is about 830 KB, against 1 MB by default.
The cost is slower encryption, roughly 190 MB/s instead of 280. `--lto full` does not help.

Decoders are linked only if used, so calling `hemogram.tl.enums.Update.from_raw` or `MessageMedia.from_raw`
adds the code for everything those can contain.

## Layout

The library is one package: its folders are plain subfolders sharing `namespace hemogram`, apart from
`tl/`. `examples/` is a package of its own in the same workspace, and `tlgen/` a separate workspace, so
it still runs when the code it generates does not compile.

| Path | What |
| --- | --- |
| `*.blood` | `app.blood` is the API above; below it are calls, sign-in, updates and the session file |
| `crypto/` | AES-IGE, RSA, Diffie-Hellman, message keys, two-step verification |
| `mtproto/` | Key exchange and encrypted session, with no I/O |
| `tl/` | `namespace hemogram.tl`: serialization; `tl/gen/` is generated |
| `examples/` | An echo bot, a script and a connection check |
| `tlgen/` | The schema compiler. To update: replace `schema/api.tl`, then `cd tlgen && blood run --release` |

## Missing

- Calls run one at a time and block.
- Updates sent while disconnected are lost; there is no gap recovery.
- No file upload or download helpers, and no calls to a data center other than the account's own.
- No Markdown or HTML formatting; pass entities through the raw API.
- A call that fails because the connection dropped is not repeated, since it may have taken effect.
- No proxies, obfuscated transport, IPv6, or perfect forward secrecy.

## Credits

The design and the cryptographic test vectors come from grammers (MIT OR Apache-2.0).
grammers is Copyright (c) 2021 Lonami.

## License

[MIT](LICENSE-MIT) or [Apache-2.0](LICENSE-APACHE), at your option.

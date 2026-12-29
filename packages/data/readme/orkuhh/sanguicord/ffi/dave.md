<h1 align="center">
  <a href="https://sanguicord.cc/"><img src="docs/banner.png" width="100%" alt="Sanguicord — Build Discord bots in native Blood"></a>
</h1>

<p align="center">
  <a href="https://sanguicord.cc/"><strong>Documentation</strong></a> &nbsp;·&nbsp;
  <a href="https://sanguicord.cc/#/first-bot">Your first bot</a> &nbsp;·&nbsp;
  <a href="https://sanguicord.cc/#/api">API reference</a> &nbsp;·&nbsp;
  <a href="https://sanguicord.cc/#/examples">Try the examples</a>
</p>

**Sanguicord** is a modular, full-featured Discord API v10 library for [Blood](https://blood-lang.org/). Write typed event handlers, slash commands, interactive collectors, rich messages, OAuth2 flows, HTTP interaction webhooks, and Voice v8 / DAVE E2EE sessions—and replay everything deterministically offline before running against Discord.

## Run locally

Install [Blood 0.0.26 and the native build tools](docs/quickstart.md#run-locally), then clone the repository and run the offline bot.

```sh
git clone https://github.com/orkuhh/sanguicord.git
cd sanguicord
blood pkg fetch
blood run
```

The [ping bot](examples/ping.blood) ignores a bot and ordinary chat, then replies **Pong!** to a human’s `!ping`. You’ll see the outgoing request in your terminal. No token or Discord connection is needed.

[Run it in your browser →](https://sanguicord.cc/#/examples?demo=ping#interactive-examples) · [Add Sanguicord to your own project →](docs/packages.md)

## A slash command and a button

The `/hello` command posts a welcome card. Clicking **Wave back** sends a private reply to the person who clicked it.

```blood
namespace mybot

pub fn client() -> sanguicord.Client {
    let bot = sanguicord.Client.new(guilds: true)
    bot.command(sanguicord.Command.slash("hello", "Show a greeting")) { move i =>
        let card = sanguicord.Embed.new()
            .title("Hello, ${i.user.display_name()}").color(0xe32642)
        let message = sanguicord.Message.new().embed(move card)
            .buttons([sanguicord.Button.primary("wave", "Wave back")])
        i.respond(move message, .Public)
    }
    bot.on_button("wave") { move i => i.ephemeral("👋") }
    bot
}
```

`Client.command` pairs the definition with its handler. [Register commands](docs/interactions.md#register-the-idea-board-in-a-test-guild) separately. For a complete application with a select menu and modal, run `blood run sanguicord.examples.board.main` and follow the [idea board source](examples/board/client.blood).

## Explore the library

| Start with | What you can do |
| --- | --- |
| [Client & intents](https://sanguicord.cc/#/client) | Choose among 21 intents, calculate the bitmask and subscribe to [79 typed events](https://sanguicord.cc/#/events). |
| [Interactions](docs/interactions.md) | Handle slash and context commands, autocomplete, forms, prefix routes, deferred replies and follow-ups. |
| [Messages & embeds](docs/messages.md) | Combine embeds, buttons, polls, attachments, forwarding, stickers and Components V2 layouts. |
| [Gateway & state](docs/gateway.md) | Configure presence, bounded caches, `zstd-stream`, heartbeat tracking and session resume. |
| [REST client](docs/rest.md) | Call Discord independently of the Gateway and explore [245 endpoint builders](https://sanguicord.cc/#/endpoints) with their request and response schemas. |
| [Voice & DAVE](docs/voice.md) | Coordinate voice joins, stream Ogg/WebM Opus over UDP AEAD RTP, and plug in `libopus` / `libdave` FFI. |
| [OAuth2 & webhooks](docs/oauth2.md) | Build PKCE (`S256`) OAuth2 flows, call user endpoints via `BearerClient`, and serve Ed25519 HTTP interactions. |
| [Sharding & framework](docs/scaling.md) | Run multi-shard bots, replicate caches to files or Redis, and build interactive collectors and command guards. |

Use [`sanguicord`](core/package.blood) for the protocol, payloads, dispatch, and local state without system capabilities. Add [`sanguicord.live`](live/package.blood) for native HTTP, WebSocket, UDP Voice, and Redis transport. Optional dynamic C FFI packages live in [`ffi/opus`](ffi/opus/package.blood) and [`ffi/dave`](ffi/dave/package.blood).

## Connect a test bot

> [!WARNING]
> The live transport uses [Blood’s experimental, unaudited TLS and cryptography](https://blood-lang.org/). Use a dedicated test bot with limited permissions. Keep credentials out of source control and chat.

Follow the [Discord setup guide](docs/quickstart.md#connect-the-ping-example) to enable Message Content, grant channel access, and verify login before running the live bot. See [troubleshooting](docs/quickstart.md#troubleshooting) and [current limitations](docs/quickstart.md#current-boundaries).

## Development

```sh
blood check
blood test
blood lint
blood build
blood run
```

The [test suite](https://sanguicord.cc/#/testing) uses synthetic data and local loopback services. The [offline documentation](docs/index.html) includes source listings and playable WebAssembly demos. Open the downloaded file in a browser and press `Ctrl+K` or `/` to search.

[Rebuild the documentation](docs/site/README.md) · [Regenerate the route table](docs/rest.md#schema-coverage-and-regeneration)

## License

Sanguicord is distributed under the [MIT License](LICENSE). The [Discord API specification](docs/discord-api-spec-license.txt) and bundled documentation assets retain their own licenses.

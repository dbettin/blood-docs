# discord

**discord** is a strongly typed [Blood](https://blood-lang.org/) library for the Discord API.

The client handles gateway sessions, automatic sharding and REST rate limits. Start with a single process and [scale across machines](#scaling-a-bot) without rewriting your command handlers.

[Documentation](https://infinitytmbots.github.io/discord.blood/) · [Start a new project](docs/index.md#start-a-separate-project) · [Scaling](#scaling-a-bot) · [API reference](docs/reference/index.md)

> [!WARNING]
> **Not for production yet.** Blood 0.0.20 uses unaudited TLS and cryptography. Use a dedicated test bot. See [test coverage and limits](#limits).

## Get started

The [example bot](examples/ping/main.blood) replies to `/ping` with `Pong!`. The client runs the shards in separate tasks and passes events to `handle` one at a time.

```rust
fn start(token: std.Redacted<str>) needs { discord.Io, std.sys.Stdio } fails { discord.model.Error } {
    let client = discord.Client.new(token, discord.ClientOptions {})?
    defer client.close()
    client.run { event =>
        if (try handle(client, event)) is .Err(e) { std.sys.Stdio.eprintln("$e") }
    }?
}

fn handle(client: discord.Client, event: discord.model.Event) needs { discord.Io } fails { discord.model.Error } {
    if event is .InteractionCreate(i) && i.data is .Command(cmd) && cmd.kind is .ChatInput && cmd.name == "ping" {
        let _ = client.reply(i, "Pong!")?
    }
}
```

Run the [example tests](examples/ping/main_tests.blood) from the repository root. They exercise the handler and command registration without a bot token.

```sh
blood pkg lock
blood test examples/ping
```

### Run it in a test server

1. Create an application in the [Developer Portal](https://discord.com/developers/applications). Under **Installation**, add the `bot` scope and use the install link to invite it. The example needs no privileged intents.
2. Set `DISCORD_TOKEN` from the **Bot** page and `DISCORD_GUILD_ID` to the test server's ID in your environment.
3. [Register the command](examples/ping/register.blood) once, then start the bot.

```sh
blood run ping.main -- register
blood run ping.main
```

Try `/ping` in the test server. The registration step creates or updates only that server's `/ping` command. On later starts, run `blood run ping.main`.

## Scaling a bot

The default client asks Discord how many shards to start and runs them in one process. It keeps state in memory, so a small bot needs no external services beyond Discord.

| Goal | What changes |
|---|---|
| Handle a slow command without holding up other events | [Run several tasks](docs/scaling.md#handle-several-events-at-once) that each call `client.next_event()` and pass the event to the same handler. |
| Spread gateway connections across machines | [Assign a shard range](docs/scaling.md#several-processes) to each process. A shared store coordinates logins and REST rate limits. |
| Deploy new command logic without reconnecting shards | [Send events to Redis workers](docs/scaling.md#events-for-other-processes). The gateway stays connected while workers restart independently. |

The client keeps sending heartbeats when its event queue fills. You can [choose what to cache](docs/scaling.md#the-cache) and [skip unused events](docs/scaling.md#event-queues) before decoding them.

## Examples

- [Read slash command options, handle a button or defer a reply](docs/examples.md)
- [Add autocomplete and forms](docs/commands.md)
- [Send embeds, attachments and webhooks](docs/messages.md)
- [Test a handler offline](docs/testing.md) and [handle API errors](docs/errors.md)
- [Receive interactions over HTTP](docs/http-interactions.md)

## Packages

Most bots only need `discord`. For a webhook sender or a single gateway connection, [install an individual package](docs/parts.md) using its folder as `path`.

| Package | Folder | Use it for |
|---|---|---|
| `discord` | `discord` | Running a bot, managing shards and replying to events |
| `discord.model` | `model` | Parsing events and building messages without I/O |
| `discord.rest` | `rest` | HTTP requests, rate limits, retries and uploads |
| `discord.gateway` | `gateway` | One shard's login, heartbeats and session |
| `discord.store` | `store` | In-memory cache and coordination between tasks |
| `discord.redis` | `redis` | Sharing state and handing events to workers across processes |

## Security

The [ban example](docs/examples.md#commands-with-options) calls `client.can_ban_member(i, id)?` to check the caller's and bot's current permissions and role positions. A server admin can override a command's default permissions.

If you receive [interactions over HTTP](docs/http-interactions.md), call `Verifier.verify_at` on the original request bytes before parsing JSON. The example uses `Store.set_if_absent` to reject repeated command IDs. Share that store across replicas.

[Report a vulnerability privately](https://github.com/infinitytmbots/discord.blood/security/advisories/new).

## Limits

The [live Discord test](docs/security-and-limits.md#limits) covered connecting, registering a command in one server and answering two `/ping` interactions. [Multi-shard tests](discord/client_tests.blood) and [session recovery tests](gateway/shard_tests.blood) use a simulated gateway. [CI](.github/workflows/ci.yml) runs the store and worker tests against Redis 7.

The client receives voice state events but can't join voice channels. Connections require IPv4. For JSON routes without a typed method, use `client.rest().request(..)`.

[Security and limits](docs/security-and-limits.md) · [Changelog](CHANGELOG.md) · [Issues](https://github.com/infinitytmbots/discord.blood/issues) · [MIT license](LICENSE)

Independent of Discord and the Blood team.

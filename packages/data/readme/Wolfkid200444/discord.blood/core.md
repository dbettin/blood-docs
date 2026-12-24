# discord.blood

Build Discord slash commands in [Blood](https://github.com/anomalyco/blood). Test a handler with JSON, then run the same handler over the Discord Gateway or behind your own HTTP endpoint.

**Live-tested on Discord.** The example bot authenticated, received Gateway READY and heartbeat acknowledgments, and returned both a public `/ping` reply and a private `/hello` greeting. The guild test reused an existing `/ping` and added only the missing `/hello`.

> [!WARNING]
> Use a development bot and test server. [Blood's TLS and cryptography are pre-alpha and unaudited](https://github.com/anomalyco/blood#readme). Keep bot tokens and raw interaction payloads out of logs and source control.

[Quick start](#quick-start) · [Live testing](#test-in-discord) · [Command example](#write-a-command) · [Package setup](#use-in-another-project) · [API](#gateway-and-rest)

## Quick start

Install [Blood 0.0.20](https://github.com/anomalyco/blood/releases/tag/v0.0.20) and Clang 16 or newer. The workspace pins the Blood version. The first fetch downloads the networking dependencies. The examples below run without a Discord account or token.

```sh
git clone https://github.com/Wolfkid200444/discord.blood.git
cd discord.blood
export PATH="$HOME/.blood/bin:$PATH"
blood pkg fetch
blood run ping.main
```

The [offline example](examples/ping/main.blood) passes a sample `/ping` interaction through the router and prints the callback body.

```json
{"type":4,"data":{"content":"Pong!","flags":0,"allowed_mentions":{"parse":[]}}}
```

Inspect the command definitions or try an optional string argument with sample data.

```sh
blood run ping.main -- --commands
blood run ping.main -- '{"type":2,"data":{"type":1,"name":"hello","options":[{"type":3,"name":"name","value":"Wolf"}]}}'
```

## Test in Discord

### 1. Check connectivity

```sh
blood run live.main -- --probe
```

The [live example](examples/live/main.blood) queries Discord's public REST endpoint, opens a secure WebSocket, prints the heartbeat interval from Hello, and disconnects without authenticating.

### 2. Authenticate a test bot

Create an application in the [Discord Developer Portal](https://discord.com/developers/applications) and install its bot in your test server with the `bot` and `applications.commands` scopes. Leave the **Interactions Endpoint URL** empty for [Gateway delivery](https://docs.discord.com/developers/interactions/receiving-and-responding). The example requests zero intents.

In Bash, enter the raw bot token at the hidden prompt, without a `Bot ` prefix.

```bash
read -rsp 'Discord bot token: ' DISCORD_TOKEN && echo
export DISCORD_TOKEN
blood run live.main -- --check
```

This uses one Gateway session start. It checks that the authenticated REST user matches the bot in READY, waits for a heartbeat acknowledgment, and disconnects. It makes no command changes and sends no messages.

### 3. Run both commands in one server

Stop any other bot process using this token to avoid competing replies. Replace `GUILD_ID` with your test server's ID.

```sh
blood run live.main -- --test-guild GUILD_ID
```

This mode lists the application's guild commands and registers missing names individually. It reuses existing definitions, so check that their options match the [example](examples/ping/main.blood). Avoid concurrent command deployments during this step.

Once the terminal prints `Gateway READY`, select your bot in Discord's command picker and try both commands.

| Run in Discord | Expected reply | Visible to |
| --- | --- | --- |
| `/ping` | `Pong!` | The channel |
| `/hello name:Wolf` | `Hello, Wolf!` | Only you |
| `/hello` without a name | `Hello, friend!` | Only you |

The test listener handles each command once in the specified server and exits after Discord accepts both replies. Added commands stay registered. Choose either form of `/hello` for the test.

### Keep the bot running

```sh
blood run live.main
```

Normal startup listens for interactions without registering commands. Stop with Ctrl+C, then run `unset DISCORD_TOKEN` in the same shell.

<details>
<summary>Optional bulk sync — replaces all of this application's guild commands</summary>

**This removes commands omitted from the local definitions, including other command types.** Review the JSON first. Use this only when the example should own the application's full command list in that server.

```sh
blood run ping.main -- --commands
blood run live.main -- --sync APP_ID GUILD_ID
```

</details>

## Write a command

A `Copy` enum connects each registered name to a handler branch. This test exercises the complete route without a network connection.

```blood
@derive(Copy)
priv enum Action { Ping }

priv fn handle(action: Action, ctx: discord.Context) -> discord.Reply {
    match action {
        .Ping => .Message("Pong!"),
    }
}

test "ping" {
    let client = discord.Client.new<Action>()
    client.register(.Ping, discord.Command {
        name: "ping",
        description: "Check if the bot is awake",
    })?
    let body = r#"{"type":2,"data":{"type":1,"name":"ping"}}"#
    assert client.dispatch(body, handle)? == discord.Reply.Message("Pong!").encode()?
}
```

- `client.register` records a local command. `client.commands_json()` exports the [registration payload](https://docs.discord.com/developers/interactions/application-commands).
- Names support lowercase ASCII letters, digits, hyphens and underscores. Options currently support strings only. Put required options first.
- `ctx.string("name")` returns an optional string. User, guild and channel IDs are also optional strings.
- Return `.Message(text)` or `.Ephemeral(text)` to reply with automatic mentions disabled. For `.Defer` and `.DeferEphemeral`, your application must send the follow-up.

## Use in another project

| Package | Git path | Purpose |
| --- | --- | --- |
| [`discord`](core/) | `core` | Command definitions, routing, reply encoding and signed HTTP interactions. No network access. |
| [`discord.net`](net/) | `net` | Discord REST v10 and a single-shard JSON Gateway client built on Blood's `http` package. |

For a standalone package, add these fields to `package.blood`. In a workspace, put `deps` in the consuming package and `grants` in `workspace.blood`. For offline routing alone, keep just the first dependency and omit the grants.

```blood
deps: [
    Dep {
        name: "discord"
        source: .Git { url: "https://github.com/Wolfkid200444/discord.blood.git", branch: "main", path: "core" }
    }
    Dep {
        name: "discord.net"
        source: .Git { url: "https://github.com/Wolfkid200444/discord.blood.git", branch: "main", path: "net" }
        caps: [.Clock, .Fs, .Net, .Process, .Random, .Scheduler]
    }
]
grants: [
    Grant { via: ["discord.net", "http"], caps: [.Clock, .Fs, .Net, .Process, .Random, .Scheduler] }
    Grant { via: ["discord.net", "http", "schedule"], caps: [.Clock] }
    Grant { via: ["discord.net", "http", "tls"], caps: [.Fs] }
    Grant { via: ["discord.net", "http", "tls.io"], caps: [.Fs, .Net] }
]
```

Run `blood pkg lock` and commit `package.lock` to pin the resolved versions. Keep both packages on the same revision when updating.

## Gateway and REST

In your application's `main`, use `provide { discord.net.Live }` and construct the REST client with `discord.net.Rest.new(token)?`. The [live example](examples/live/main.blood) shows a complete listener with error handling.

`gateway.listen(rest)` calls your handler with each event's name, sequence number and JSON data. Return `true` to continue or `false` to disconnect. For `INTERACTION_CREATE`, call `event.respond(client, handle)` to route the command and send its initial callback over REST.

The Gateway schedules heartbeats with initial jitter, watches for missing acknowledgments, and attempts to resume sessions with bounded reconnects. Session state lives in memory. Handlers run synchronously, so keep them short to avoid delaying heartbeats or missing Discord's [three-second response deadline](https://docs.discord.com/developers/interactions/receiving-and-responding).

| Call | Result |
| --- | --- |
| `discord.net.probe()` | Public Gateway heartbeat interval in milliseconds |
| `rest.check_login()` | Heartbeat interval after verifying bot identity and an acknowledgment |
| `rest.gateway_bot()` | Gateway URL, shard count and session limits |
| `rest.current_user()` | Bot user JSON |
| `rest.send_message(channel_id, text)` | Created message JSON, with automatic mentions disabled |
| `rest.add_missing_guild_commands(guild_id, client)` | Number of guild slash commands added |
| `rest.sync_guild(app_id, guild_id, client)` | Command list after a bulk overwrite |
| `discord.net.interaction_callback(id, token, body)` | Initial interaction callback without a bot authorization header |

REST errors include the HTTP status and Discord error code when available. For `RestError.RateLimited { retry_ms, global }`, wait at least `retry_ms` before retrying. The client has no shared rate-limit queue and never retries writes automatically.

## HTTP interactions

If you run your own [HTTP endpoint](https://docs.discord.com/developers/interactions/overview), pass the **unmodified request body** to `client.dispatch_signed(public_key, signature, now, body, handle)`.

1. Build `discord.Signature` with `timestamp` from `X-Signature-Timestamp` and `ed25519` from `X-Signature-Ed25519`.
2. Supply the application's hex public key and current Unix time in seconds. The verifier allows five minutes of clock skew. Deduplicate interaction IDs before performing side effects.
3. Return HTTP 401 for missing headers or `InvalidSignature`. Return successful callbacks as HTTP 200 with `Content-Type: application/json`. The router answers Discord's verification PING automatically.

Reserve `client.dispatch(body, handle)` for trusted fixtures or already authenticated interactions.

## Development

The automated suite runs without a bot token. Live checks are opt-in.

```sh
blood check
blood lint core/src net/src examples
blood test --engine native
blood build ping.main -o ./ping
blood build live.main -o ./live
```

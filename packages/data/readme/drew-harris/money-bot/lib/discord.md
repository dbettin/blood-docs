# discord

A Blood library for single-shard Discord bots using the v10 JSON gateway and
REST API. It depends on Blood's `http` package and has no dependency on the
trading bot, SQLite, libvips or JavaScript.

## Using the package

Add `lib/discord` as a workspace member and include this dependency in the
consuming package:

```blood
Dep { name: "discord", caps: [.Clock, .Fs, .Net, .Process, .Random, .Scheduler, .Stdio] }
```

Add `http` directly for `http.Client.Host` and copy the transport grants from
the root `workspace.blood`. Run `blood pkg fetch`. The following bot replies
to a registered `/ping` command:

```blood
namespace example

priv fn handle(event: discord.Event) needs { http.Client, std.sys.Clock, std.sys.Stdio } {
    if event.name != "INTERACTION_CREATE" { return }
    let x = discord.Interaction.parse(event.data)
    if x.kind != .Command || x.name != "ping" { return }
    let response = discord.Responder.new(event.data)
    if (try response.reply(discord.private_message("Pong!"))).is_err() {
        std.sys.Stdio.eprintln("Could not send ping response")
    }
}

pub fn main() -> u8 {
    provide { http.Client.Host } {
        let token = std.sys.Env.var("DISCORD_BOT_TOKEN") ?? ""
        if token.is_empty() { return 1 }
        try {
            discord.run(token, discord.GUILDS) { event => handle(event) }?
            0u8
        } catch { _ => 1u8 }
    }
}
```

`run` handles heartbeats, resume, reconnect and SIGINT/SIGTERM. Four workers
process events concurrently and drain on shutdown. Keep shared state
thread-safe. `run_until` accepts an additional stop predicate.

## API

- `Client.new(token)` provides authenticated `get`, `user`, `send`, `edit`,
  `delete` and `reply`. `deploy` explicitly replaces global commands.
- `Interaction.parse` reads guild and DM users, command options, focused text,
  selections, modal fields and the source message's ephemeral flag.
- Create one `Responder` per interaction. Acknowledge once with `reply`,
  `update`, `modal`, `autocomplete`, `defer_reply` or `defer_update`. After a
  defer, call `edit`, `delete` or `follow_up`. Webhooks use the interaction
  token and omit the bot authorization header.
- `Message` combines JSON data with optional `File` bytes. Use `container`,
  `section`, `text`, `gallery`, `row`, `button` and `select` for Components V2.
  Use `custom_id` and `parse_id` for colon-separated, percent-encoded values.
- `command`, `subcommand`, `user_menu` and the option builders produce JSON
  definitions for a separate registration step.

The transport uses Blood's native, unaudited TLS. Treat gateway events and
webhook paths as secrets. Avoid logging them.

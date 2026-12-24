[![discord.blood: the agent-first library for modern Discord bots](docs/assets/banner.png)](https://discord.bloodpkgs.org/)

[![Current version](https://img.shields.io/github/v/tag/infinitytmbots/discord.blood?label=current&color=dc1f3a&labelColor=131211)](https://github.com/infinitytmbots/discord.blood/releases)

**discord.blood** is a library for writing Discord bots in [Blood](https://blood-lang.org/). Commands, buttons and forms are enums, and one function answers them. The compiler refuses what Discord would refuse, and every command runs without a token, so an agent can check its own work.

Tell your agent:

```text
Build a Discord bot with https://github.com/infinitytmbots/discord.blood and read its skill.
```

[Guide](https://discord.bloodpkgs.org/) · [Cheat sheet](https://discord.bloodpkgs.org/cheat-sheet.html) · [Something doesn't work](https://discord.bloodpkgs.org/troubleshooting.html) · [API reference](https://discord.bloodpkgs.org/reference/) · [Coming from discord.js, discord.py or poise](https://discord.bloodpkgs.org/coming-from.html)

> [!WARNING]
> **Not for production yet.** Blood 0.0.22 uses unaudited TLS and cryptography. Use a test bot. See [what has been tested](https://discord.bloodpkgs.org/security-and-limits.html#limits).

![Code on the left, Discord on the right. A doc comment, a variant and a field of an enum become the command /hello with its description and its option, and the bot answers "Hello, ada!"](docs/assets/demo.gif)

## Your first bot

This is all of it. It adds `/since`, which shows since when someone has been on Discord.

```rust
namespace mybot

@derive(discord.Commands)
enum Slash {
    /// Shows since when someone has been on Discord
    Since {
        /// Whose account
        who: discord.User,
    },
}

fn on_command(ctx: discord.Context, command: Slash) needs { discord.Io } fails { discord.Error } {
    match command {
        .Since { who } => ctx.reply("${who.display_name()} joined Discord on ${discord.time_mention(who.id.created_at(), .LongDate)}")?,
    }
}

pub fn main() -> u8 {
    provide { discord.Live } {
        discord.run { ctx, command => try on_command(ctx, command) }
    }
}
```

- `Slash` lists the commands. `Since` becomes `/since`, and `who` is what people fill in. The `///` comments are what they read in Discord.
- `on_command` answers. If you forget a command here, the program doesn't compile.
- `needs { discord.Io }` says that the function talks to Discord, and `fails { discord.Error }` that this can go wrong. The `?` after a call means: if it goes wrong, stop here. The library then tells the person that something went wrong, and prints the reason for you.
- `main` starts the bot. `provide { discord.Live }` connects it to the real Discord. You can copy `main` as it is.

## Run it

You need Blood 0.0.22. The [setup guide](https://discord.bloodpkgs.org/setup.html) shows how to install it.

**1. Make a project.** Run `blood new mybot`, and put the code above into `mybot/main.blood`. Replace `mybot/package.blood` with this. It says where the library is, and what it may use, such as the network.

```rust
Package {
    name: "mybot"
    entry: "mybot.main"
    deps: [
        Dep {
            name: "discord"
            source: .Git { url: "https://github.com/infinitytmbots/discord.blood", tag: "v0.3.0", path: "discord" }
            caps: [.Clock, .Env, .Fs, .Net, .Process, .Random, .Scheduler, .Stdio]
        }
    ]
    grants: [
        Grant { via: ["discord", "http"], caps: [.Clock, .Fs, .Net, .Process, .Random, .Scheduler] }
        Grant { via: ["discord", "http", "schedule"], caps: [.Clock] }
        Grant { via: ["discord", "http", "tls"], caps: [.Fs] }
        Grant { via: ["discord", "http", "tls.io"], caps: [.Fs, .Net] }
    ]
}
```

**2. Try it without Discord.** You need no account for this.

```sh
cd mybot
blood pkg lock
blood run -- try /since who:500
```

```text
user500 joined Discord on <t:1420070400:D>
```

Discord shows `<t:..>` as a date in the reader's language.

**3. Put it on Discord.** Create an app in the [Developer Portal](https://discord.com/developers/applications). Under **Installation**, add the `bot` scope and open the link to invite the bot to your server. Copy the token from the **Bot** page. It is the bot's password, so keep it out of your code. This asks for it without showing it:

```sh
read -rs DISCORD_TOKEN && export DISCORD_TOKEN
blood run -- check
blood run
```

`check` tests the login and changes nothing. `blood run` starts the bot. Now type `/since` in your server. If it doesn't show up, restart the Discord app.

## Next steps

Each step is a small addition. What you have written stays.

| | |
|---|---|
| [Options](https://discord.bloodpkgs.org/commands.html) | Numbers, choices, limits, subcommands, suggestions while typing |
| [Replies](https://discord.bloodpkgs.org/messages.html) | Embeds, private answers, slow commands, files |
| [Buttons and menus](https://discord.bloodpkgs.org/components.html), [forms](https://discord.bloodpkgs.org/forms.html) | Ask people something |
| [Checks and errors](https://discord.bloodpkgs.org/errors.html) | Permissions, cooldowns, saying no |
| [Messages and other events](https://discord.bloodpkgs.org/events.html) | React to more than commands |
| [A database](https://discord.bloodpkgs.org/database.html), [tests](https://discord.bloodpkgs.org/testing.html), [a server](https://discord.bloodpkgs.org/hosting.html) | Remember things, and stay online |

The [examples](examples) folder has whole bots, such as one for [moderation](https://discord.bloodpkgs.org/examples.html).

## When the bot grows

You don't need any of this at first, and your commands stay the same:

- [Split the commands over several files](https://discord.bloodpkgs.org/modules.html)
- [Run in several processes, or behind Redis](https://discord.bloodpkgs.org/scaling.html)
- [Receive commands over HTTP](https://discord.bloodpkgs.org/http-interactions.html)
- [Use only the HTTP API or the gateway](https://discord.bloodpkgs.org/parts.html)

## About

Voice isn't supported. [Security and limits](https://discord.bloodpkgs.org/security-and-limits.html) says what the library checks for you and what has been tested. [Report a vulnerability privately](https://github.com/infinitytmbots/discord.blood/security/advisories/new).

[Changelog](CHANGELOG.md) · [Moving from older versions](https://discord.bloodpkgs.org/migrating.html) · [Issues](https://github.com/infinitytmbots/discord.blood/issues) · [MIT license](LICENSE)

Independent of Discord and the Blood team.

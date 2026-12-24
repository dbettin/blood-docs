# blood-sessions

**Saved SSH sessions for Blood.** Reads a `sessions.toml` (the format [ams-term](https://github.com/msalexms/ams-term) writes) or an OpenSSH `~/.ssh/config`, and gives the `ssh` arguments that open each entry.

Requires Blood 0.0.19. Blood is pre-alpha, so expect this library to change with it.

## Install

In your `package.blood`:

```blood
deps: [
    Dep { name: "sessions", source: .Git { url: "https://github.com/msalexms/blood-sessions", tag: "v0.11.0" }, caps: [.Fs] }
]
```

Then run `blood pkg lock`.

`.Fs` is only for `ConfigFiles.Disk()`; leave `caps` out if you do not use it.

## Use

```blood
let list = sessions.parse(text)?
if sessions.ssh_args(list[0]) is .Some(args) {
    // run `ssh` with `args` inside a PTY
}
```

## API

- `from_address("user@host:port", id)` and `append(text, session)` add a session without
  rewriting the entries already there.
- `remove(text, id)` deletes one entry and refuses when it cannot do it cleanly.
- `put(text, session)` adds the session, or changes the one that has its id.
- `rename`, `move_to`, `set_favorite` and `update` edit one entry and keep its other fields.
- `ssh_args_in(session, list)` also takes jump hosts that are names of sessions in the list, and
  `jump_chain` gives the servers on the way.
- `parse_ssh_config(text, home)` reads the hosts of an OpenSSH `~/.ssh/config`; `from_json` and
  `to_json` read and write the file ams-term exports. `merge(text, found, id_prefix)` adds either
  to a `sessions.toml`, skipping sessions it already has.
- `read_ssh_config(path, computer)` does the same with the files it includes, given a `ConfigFiles`:
  `ConfigFiles.Disk()` reads this computer's.
- The rest are pure functions, no file or network access: you read the file and you start `ssh`.
- Passwords are not part of the file; `ssh` asks for them in the terminal.
- Values that `ssh` could read as options are refused.
- A `startup_command` assumes a POSIX shell on the server.

## Standards

`read_ssh_config` follows ssh_config(5) for `HostName`, `User`, `Port`, `IdentityFile` (the first
one), `ProxyJump`, `ForwardAgent`, `Include`, `Host` and `Match`, with tokens and environment
variables. `parse_ssh_config` is the same for a text alone, without `Include` or this computer's
names. Not covered: `Match exec`, which would run a command just to list hosts, and
`Match localnetwork` (those blocks are skipped); `CanonicalizeHostname`; `ProxyCommand`; the tokens
`%C` and `%i`; and tokens that depend on the server in an `Include`.
`from_address` reads the destinations of ssh(1), except `ssh://` ones with encoded characters.

## Develop

```sh
blood test
```

## License

MIT, see [LICENSE](LICENSE).

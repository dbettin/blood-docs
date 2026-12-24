# agentblood

A small desktop window for coding agents that speak the
[Agent Client Protocol](https://agentclientprotocol.com) (v1 and v2), written in
[Blood](https://github.com/anomalyco/blood). An experiment: it ports the groundwork of
[agentpool-rs](https://github.com/phil65/agentpool-rs) to see how far Blood and its UI carry.

It starts agents as programs or reaches them over HTTP and WebSocket, shows several sessions at
once, folds tool calls, shows diffs, asks for permission, and lets prompts wait while a turn runs.

![A session with a folded tool call, a diff and an answer](docs/chat.png)

## Build

Needs Blood 0.0.21, and on Linux what [its `ui` package lists](https://github.com/anomalyco/blood/tree/v0.0.21/pkg/ui#install):
Clang, the development packages of Wayland, XCB, xkbcommon, FreeType, HarfBuzz and Fontconfig, and
wgpu-native v29. Headers outside `/usr/include` and `/usr/local/include` are only found when
`BLOOD_CC` names a Clang (or a wrapper of it) in the `bin/` next to their `include/`.

```sh
tools/vendor-ui.sh   # fetches Blood's ui package, see the script for why
blood build agentblood.main -o build/agentblood
blood build agentblood.cli.main -o build/agentblood-cli
```

## Use

```sh
build/agentblood --agent codex --cwd ~/project
build/agentblood-cli --cwd ~/project codex "What is this project about?"
build/agentblood --demo chat                      # a made-up session
build/agentblood --demo chat --shot chat.png      # the same as a picture, without a window
```

Agents are read from `~/.config/agentblood/agents.json`; without it there are Claude Code, Codex
and opencode.

```json
{"agents": [
  {"id": "codex", "name": "Codex", "command": "codex-acp"},
  {"id": "far", "name": "Far away", "url": "wss://example.com/acp", "headers": {"Authorization": "Bearer …"}}
]}
```

An agent inherits all environment variables. With `"inherit_env": false` in its entry (or `--clean-env`
for the command-line client) it gets only the basic ones, such as `HOME`, `PATH`, `LANG` and `XDG_*_HOME`,
and what its `"env": {"KEY": "value"}` sets. So API keys in your shell stay there. It is no sandbox: the
agent can still read your files.

| Key | |
|---|---|
| Enter, Shift+Enter | send, new line |
| Escape | stop the turn |
| Page Up, Page Down | scroll |
| Ctrl+A, C, X, V, Z | as usual, in the composer |
| Ctrl+Q | quit |

What is inside: [docs/architecture.md](docs/architecture.md).

## License

MIT

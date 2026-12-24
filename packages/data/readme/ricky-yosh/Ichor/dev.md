# Ichor

Ichor is a 2D and 3D game engine in development. People and agents build
games in **Blood** using a local project service, a command line client
and a native Rune editor. The service owns edits, history and permissions.
It stores projects locally with [Blood's bsqlite](docs/decisions-made/native-storage-and-ui.md).

## Try the beta on Apple silicon

[Download verified builds](tools/ci/README.md#download-a-verified-build) for the
Mac editor, player and CLI or the Linux headless tools. Development Mac builds
are ad-hoc signed. Check the receipt and installation notes before opening them.

Install [Blood 0.0.19](docs/research/blood-setup.md) and Xcode Command
Line Tools to build game code. To build Ichor itself from this checkout, run

```sh
blood pkg fetch
sh tools/build.sh desktop
open build/Ichor.app
```

Choose **Create from template**. Pick **2D dungeon** for Lantern Vault
or **3D arena** for Signal Ridge. Use **Choose parent folder…** and name
the new project. Review it and confirm the local session. Open **Build and play**
to compile and try the game. Use **Package project** to make a release.
[Ichor Player](player/README.md#install-with-finder) installs it from
Finder and saves progress separately from the project.

To try both games with original music and sound effects, run
`python3 tools/desktop/examples.py "$HOME/Ichor Examples"` with a new
folder. [Open an editable project or install a game](docs/examples/editable-games.md#try-both-games-with-sound).

## Start from a terminal

To try a smaller example, create the starter in a new directory. For
[headless use](docs/getting-started.md#start-a-project), add `--headless`
to `new` and `open` and skip the editor steps.

```sh
build/ichor new "$HOME/Ichor Games/Lantern"
```

Choose **Check this session** in the editor. Try **Scene**, **Inspector**
and **Build and play**. Closing the editor keeps the service running. Use
a second terminal to build the game and guide the starter around the wall.

```sh
game="$HOME/Ichor Games/Lantern"
build/ichor build "$game"
build/ichor play "$game" --actions ddwwdddd
build/ichor close "$game"
```

The starter reaches the exit on tick eight. Edit `src/game.blood` in your
project to change the rules. Use `build/ichor open "$game"` to reopen it.
Enable `--trust-code` only when you trust the project's native code.

Use `--template 2d` or `--template 3d` for an [empty game](docs/examples/new-game.md).
The [Actor example](docs/examples/actors.md) shows how to edit the scene,
read a player's starting health in Blood and save progress in an installed game.
[Define a custom component](docs/examples/components.md) to give a player
a reward and tune it in the scene.
Use `--template roguelike` or `--template shooter` to explore combat,
camera controls and [two editable games](docs/examples/editable-games.md).
You can [save and replay a run](docs/examples/recordings.md) or
[compare frames and object positions](docs/examples/visual.md).

[Getting started](docs/getting-started.md) covers building, packaging,
playing without the source tree, project recovery and the Debug CLI.
[Editor controls](editor/README.md) cover authoring, play and inspection.

## Development

Start with the [implementation queue](PROGRESS/queue.md). Find the exact
contract ID in the [matrix](PROGRESS/matrix.md) and follow it to the owner's
acceptance criteria. [Implementation references](PROGRESS/implementation.md)
point to code, tests and gaps. The [work log](PROGRESS/work.md) records
actual runs and their limits.

For editor work, open the [UI mockups and interaction clips](docs/design/README.md)
and follow the [UI acceptance guide](PROGRESS/evidence.md#ui-acceptance).
The [creator guide](PROGRESS/creator-workflows.md) covers Point & Tell,
playable previews before committing and composing music for games.

[Build and test Ichor](docs/development.md) on Linux x86-64 or macOS on
Apple silicon. [Target qualification](docs/research/blood.md) and engine
verification are still pending.

[Contributor guidance](AGENTS.md) · [Engine design](docs/README.md) · [Progress and evidence](PROGRESS/README.md)

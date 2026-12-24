# nectr

See what fills your Mac, clear caches safely, and remove apps with their files. Written in [Blood](https://github.com/anomalyco/blood).

```sh
nectr                       # the full-screen app
```

Everything is there: Home, Clean, Files, Apps and Leftovers. Use the arrow keys or the mouse, Space to tick, Enter to go on and `u` to undo. Nothing moves until you answer a question with `y`, and nectr checks every item again before it does.

The same things work as commands:

```sh
nectr scan                  # measure known cache folders
nectr analyze ~/Projects    # browse a folder by size
nectr clean                 # preview; add --apply to move caches to the Trash
nectr clean apps gradle     # only these places
nectr uninstall "Some App"  # preview; add --apply to move the app and its files
nectr clean web             # only browser and web-app caches
nectr leftovers             # files of apps that are gone
nectr undo                  # put the last batch back
nectr status --watch        # disk, memory, battery, busiest programs
nectr keep ~/.cache/models  # never move this path
```

In a terminal, slow commands show a live line with what has been measured so far. It goes to standard error and disappears when the command is done, so piped and `--json` output is clean. Set `NO_COLOR` to show it without colour.

## Safety

- `clean` and `uninstall` only preview unless you add `--apply`, and then they ask first.
- Nothing is deleted. Items move to a dated folder in the Trash, so space comes back when you empty it.
- `undo` never overwrites a newer file.
- Links are never followed or moved. Items used in the last hour, Apple's caches and your keep list are skipped.
- `uninstall` matches files by exact bundle ID. Files that only share the app's name are listed, not moved.
- `logs` and `tools` are cleaned only when you name them. `go` is never cleaned.

Run `nectr` from a terminal with Full Disk Access if macOS denies access to a folder.

## Browser caches

`web` finds every browser and app built on Chromium by its folder layout. It takes only caches that fill up again by themselves, never history, logins, extensions or offline site data. An app with any file open is skipped. Safari is left to macOS.

## Leftovers

A file counts as left over only when no app or background service from the same developer is installed, no installed command matches its name, and nothing in it changed for 30 days. It can still be the only copy of something, so `--apply` works only on the ones you name. `Containers` and `Group Containers` are not checked.

## Speed

Folders are read with macOS's bulk listing call and shared between 8 readers. `analyze --plain` reuses sizes for up to 5 minutes and says so; `--fresh` measures again. A change deep inside a folder can be missed in that time. `clean` and `uninstall` always measure for themselves.

## Build

Needs Blood 0.0.21, macOS 15 or newer, Apple Silicon and the Xcode Command Line Tools. The version and release scripts also need Node 24 and pnpm.

```sh
pnpm install
blood pkg fetch
pnpm test
pnpm build                              # bin/nectr
pnpm smoke                              # installs the npm package in an empty folder and tries it
install -m 755 bin/nectr ~/.local/bin/nectr
```

## Releasing

1. With each change, run `pnpm changeset`, pick patch, minor or major, and commit the file it writes.
2. After the change reaches `main`, a pull request called "Release" collects the waiting changesets, sets the version and updates the changelog.
3. Merging that pull request publishes a GitHub release, and the npm package once publishing is on.

`package.json` holds the version. `pnpm version-packages` copies it into `package.blood` and `src/main.blood`, and CI fails if they differ.

To turn on npm, publish the first version by hand, let this repository publish the rest, then set the switch:

```sh
npm login
pnpm build && npm publish
npm trust github nectr --repo later-stuff/nectr --file release.yml --allow-publish
gh variable set NPM_PUBLISH --body true --repo later-stuff/nectr
```

Nectr's history and keep list are in `~/Library/Application Support/nectr`.

## License

[MIT](LICENSE). The program includes parts of Blood; its licenses are in [licenses](licenses).

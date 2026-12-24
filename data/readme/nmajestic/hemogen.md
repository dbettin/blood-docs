# Hemogen

Hemogen sorts your RimWorld mod list, tells you why each mod moved, and finds problems such as missing dependencies. It is a command-line program for Linux and RimWorld 1.7.

```text
$ hemogen sort
warning: Old Lamps doesn't list RimWorld 1.7 as a supported version, so it may not work.
Core
Shared Tools (moved: More Crops needs Shared Tools)
More Crops (moved: Crop Colors lists More Crops in loadAfter)
Crop Colors
Old Lamps
2 mods moved. ModsConfig.xml wasn't changed.
```

## How it differs from the game's auto-sort

Both read the load order rules in each mod's `About.xml`: `loadBefore`, `loadAfter`, `forceLoadBefore`, and `forceLoadAfter`. Hemogen also does the following:

- It puts a mod's dependencies above the mod, even when the author gave no load order rule.
- It moves as few mods as it can, and prints the reason for each move.
- When rules contradict each other, it prints every rule in the loop. The game names one mod.
- It backs up your list before it saves a new order.

## Is it safe?

- `hemogen sort` and `hemogen check` change no files.
- `hemogen sort --write` and `hemogen undo` change only `ModsConfig.xml`, and only after a backup. They save nothing while RimWorld is running.
- Hemogen never changes your mods, and it never connects to the internet.

## Install

The first release isn't out yet. Until then, [build Hemogen from source](#build-from-source).

You need an x86-64 Linux system with glibc 2.36 or newer, such as Debian 12.

1. Download the program and its checksum:

   ```sh
   version=v0.1.0
   curl -fLO "https://github.com/nmajestic/hemogen/releases/download/$version/hemogen-$version-linux-x86_64.tar.gz"
   curl -fLO "https://github.com/nmajestic/hemogen/releases/download/$version/hemogen-$version-linux-x86_64.tar.gz.sha256"
   ```

2. Check the download. The command must print `OK`:

   ```sh
   sha256sum --check "hemogen-$version-linux-x86_64.tar.gz.sha256"
   ```

3. Unpack the program and put it in a folder on your `PATH`:

   ```sh
   tar -xzf "hemogen-$version-linux-x86_64.tar.gz"
   install -D "hemogen-$version-linux-x86_64/hemogen" ~/.local/bin/hemogen
   ```

If your shell can't find `hemogen`, add `~/.local/bin` to your `PATH`.

## Use

Hemogen looks for the game in the default Steam library. If yours is somewhere else, add `--game` with the RimWorld folder:

```sh
hemogen check --game /mnt/games/steamapps/common/RimWorld
```

To use another `ModsConfig.xml`, add `--config` with its path. The Windows version of the game under Proton needs `--config`, and Hemogen hasn't been tested with it.

### Find problems

```text
$ hemogen check
error: More Crops must load before Crop Colors, because Crop Colors lists More Crops in loadAfter.
error: Shared Tools must load before More Crops, because More Crops needs Shared Tools.
warning: Old Lamps doesn't list RimWorld 1.7 as a supported version, so it may not work.
Run `hemogen sort` to see an order that fixes the "must load before" errors.
```

`hemogen check` also reports missing dependencies, incompatible mods, mods that are installed or listed twice, and rules that contradict each other.

### Save the new order

Close RimWorld first. `hemogen sort` shows the new order, and `--write` saves it:

```text
$ hemogen sort --write
warning: Old Lamps doesn't list RimWorld 1.7 as a supported version, so it may not work.
Core
Shared Tools (moved: More Crops needs Shared Tools)
More Crops (moved: Crop Colors lists More Crops in loadAfter)
Crop Colors
Old Lamps
2 mods moved. ModsConfig.xml was saved. The old list is here: /home/player/.config/unity3d/Ludeon Studios/RimWorld by Ludeon Studios/Config/ModsConfig.xml.2026-12-23T154156Z.637887b4.bak
```

### Go back to the old order

```text
$ hemogen undo
ModsConfig.xml was restored from /home/player/.config/unity3d/Ludeon Studios/RimWorld by Ludeon Studios/Config/ModsConfig.xml.2026-12-23T154156Z.637887b4.bak. The list it replaced is here: /home/player/.config/unity3d/Ludeon Studios/RimWorld by Ludeon Studios/Config/ModsConfig.xml.2026-12-23T154159Z.3f028132.bak. Run `hemogen undo` again to switch back.
```

If you changed the list after Hemogen saved it, `hemogen undo` stops. `hemogen undo --force` restores the old list anyway, and backs up your changed list first.

### Restore an older backup by hand

Hemogen keeps every backup in the same folder as `ModsConfig.xml`, and never deletes one. The time in the file name is in UTC.

1. Close RimWorld.
2. List the backups:

   ```sh
   cd ~/.config/unity3d/"Ludeon Studios/RimWorld by Ludeon Studios/Config"
   ls ModsConfig.xml.*.bak
   ```

3. Copy the one you want over `ModsConfig.xml`:

   ```sh
   cp ModsConfig.xml.2026-12-23T154156Z.637887b4.bak ModsConfig.xml
   ```

### Exit codes

| Code | Meaning |
| --- | --- |
| 0 | The command did its work. For `check`, there are no errors. |
| 1 | The rules contradict each other, or `check` found an error. |
| 2 | The command line is wrong, or Hemogen can't read, save, or print something. |

## Build from source

Hemogen is written in [Blood](https://github.com/anomalyco/blood) and is tested with Blood 0.0.19.

1. Install `git`, `curl`, `lld`, and Clang 16 or newer with your package manager. The `clang` package of Debian 12 is too old.
2. Install Blood:

   ```sh
   curl -fsSLO https://github.com/anomalyco/blood/raw/v0.0.19/tools/install/install.sh
   sh install.sh --version 0.0.19
   export PATH="$HOME/.blood/bin:$PATH"
   ```

3. Build Hemogen, and put it in a folder on your `PATH`:

   ```sh
   git clone https://github.com/nmajestic/hemogen.git
   cd hemogen
   blood pkg fetch
   blood build --release
   install -D hemogen ~/.local/bin/hemogen
   ```

The program you build this way needs a processor with AVX2. To build one that runs on any x86-64 processor, use `BLOOD_CPU=generic blood build --release`.

Before you send a change, run `blood check`, `blood lint`, and `blood test`.

## License

Hemogen is under the [GNU Affero General Public License, version 3](LICENSE): you can use, study, change, and share it, but if you share a changed version or let people use one over a network, you must give them its source code under the same license.

Hemogen is a fan project. Ludeon Studios doesn't make or endorse it.

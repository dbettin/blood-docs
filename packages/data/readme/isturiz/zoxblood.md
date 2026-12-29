# zoxblood

The smarter `cd` you know from [zoxide](https://github.com/ajeetdsouza/zoxide),
written in [Blood](https://github.com/anomalyco/blood).

[![Three queries, each a red block that falls onto the path it matches: foo skips foobar for foo, brysnc finds brsync, and src lib finds a directory never visited.](docs/intro.gif)](docs/intro.mp4)

<sub>[Watch it with sound](docs/intro.mp4). Made with [Bloodshot](https://github.com/anomalyco/bloodshot).</sub>

> [!WARNING]
> Blood itself is pre-alpha.

```sh
z brsync        # go to the directory you use most that's called brsync
z work brs      # one with "work" in its path and "brs" in its name
z ..            # paths work too, and so does z -
zi brs          # choose with fzf
```

It reads and writes zoxide's database, so your history is there from the first
moment and both can be used side by side.

## Set up

With [Homebrew](https://brew.sh), on macOS and Linux:

```sh
brew install isturiz/tap/zoxblood
```

Or download it from the [latest release](https://github.com/isturiz/zoxblood/releases/latest)
and put it in a directory of your `PATH`, such as `~/.local/bin`:

```sh
mkdir -p ~/.local/bin
curl -fsSL https://github.com/isturiz/zoxblood/releases/latest/download/zoxblood-aarch64-apple-darwin.tar.gz | tar -xz -C ~/.local/bin zoxblood
```

| System | File |
|---|---|
| macOS 15 or later, Apple silicon | `zoxblood-aarch64-apple-darwin.tar.gz` |
| macOS 15 or later, Intel | `zoxblood-x86_64-apple-darwin.tar.gz` |
| Linux, ARM | `zoxblood-aarch64-unknown-linux-musl.tar.gz` |
| Linux, x86-64 | `zoxblood-x86_64-unknown-linux-musl.tar.gz` |
| Windows, x86-64 | `zoxblood-x86_64-pc-windows-msvc.zip` |

Or build it with [Blood](https://github.com/anomalyco/blood) 0.0.25. On Windows
that's `-o build/zoxblood.exe`:

```sh
blood build --release --lto full --opt s zoxblood.main -o build/zoxblood
```

`zi` needs [fzf](https://github.com/junegunn/fzf).

Then add it to your shell's configuration, at the end:

| Shell | File | Line |
|---|---|---|
| bash | `~/.bashrc` | `eval "$(zoxblood init bash)"` |
| elvish | `~/.elvish/rc.elv` | `eval (zoxblood init elvish \| slurp)` |
| fish | `~/.config/fish/config.fish` | `zoxblood init fish \| source` |
| nushell | the one in `$nu.config-path` | `source ~/.zoxblood.nu`, after `zoxblood init nushell \| save -f ~/.zoxblood.nu` |
| powershell | the one in `$profile` | `Invoke-Expression (& { (zoxblood init powershell \| Out-String) })` |
| tcsh | `~/.tcshrc` | `source ~/.zoxblood.tcsh`, after `zoxblood init tcsh > ~/.zoxblood.tcsh` |
| xonsh | `~/.xonshrc` | `execx($(zoxblood init xonsh), 'exec', __xonsh__.ctx, filename='zoxblood')` |
| zsh | `~/.zshrc` | `eval "$(zoxblood init zsh)"` |
| other POSIX shells | theirs | `eval "$(zoxblood init posix --hook prompt)"` |

`--cmd`, `--hook` and `--no-cmd` do what they do in zoxide, and so do its
environment variables.

The manual is in `man`, and completions for the `zoxblood` command itself in
`contrib/completions`. `init.fish` and `zoxblood.plugin.zsh` are for plugin
managers.

If you come from another tool, `zoxblood import` takes over the history of
atuin, autojump, fasd, z, z.lua or zsh-z. `zoxblood edit` changes the scores of
directories, or forgets them, in a screen made with fzf.

## What differs from zoxide

- **Whole names go first.** `foo` finds `~/work/foo` before `~/work/foobar`,
  even if you visit the second more.
- **Slips are understood.** If nothing matches, `brysnc` finds `brsync` and `wsp`
  finds `workspace`. It says so when it guesses.
- **Directories below the current one count**, also if you've never been there.
  `src lib` leads to `./src/lib`.
- **Visits aren't lost** when two zoxbloods save at the same time: they wait for
  each other.
- A query only writes to the database when there are old entries to forget.

`_ZB_STRICT=1` turns the first three off.

## Speed

Medians of 200 runs each on an Apple M5 Pro, against zoxide 0.11.0 from Homebrew:

| Command | Directories | zoxide | zoxblood |
|---|---:|---:|---:|
| `add` | 100 | 5.4 ms | 2.4 ms |
| `query` | 100 | 5.2 ms | 1.7 ms |
| `query --list` | 100 | 5.2 ms | 1.7 ms |
| `add` | 10,000 | 7.2 ms | 3.5 ms |
| `query` | 10,000 | 7.6 ms | 2.7 ms |
| `query --list` | 10,000 | 9.0 ms | 3.5 ms |

Most of the difference is in saving. zoxide saves after every query, and waits
until the disk has it for good. zoxblood only makes sure that a crash can't leave
a damaged file, though it may undo the last visits.

With 10,000 directories it takes up to 4.2 MiB of memory where zoxide takes 5.3,
and the program is 0.93 MB instead of 1.02. `tests/bench.py` measures all of this.

zoxblood is an independent port. It isn't affiliated with zoxide or its author.

## License

MIT, as zoxide. See [LICENSE](LICENSE).

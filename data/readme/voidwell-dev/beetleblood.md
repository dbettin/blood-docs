<div align="center">

# Beetleblood

**Run the same failing command three times and he shows up.**

[Install](#install) · [Coroner](https://github.com/voidwell-dev/coroner) · [Murmur](https://github.com/voidwell-dev/murmur) · [Vampire](https://github.com/voidwell-dev/vampire)

![A command fails three times. Beetleblood says no files changed, names the process on port 3000 and heckles](docs/beetleblood.gif)

</div>

Beetleblood is a zsh hook written in [Blood](https://github.com/anomalyco/blood). He tells you what changed between attempts and who is holding the port. He's rude about it. You can ask him to be nice, and you'll regret that too.

## Install

You need zsh, [Blood 0.0.19](https://github.com/anomalyco/blood/releases/tag/v0.0.19) and its [build prerequisites](https://github.com/anomalyco/blood/tree/v0.0.19#get-started).

```sh
git clone https://github.com/voidwell-dev/beetleblood.git
cd beetleblood
blood pkg fetch
blood build -o ./beetleblood
cp beetleblood ~/.local/bin/
```

If `~/.local/bin` isn't on your `PATH`, copy it to a folder that is.

*All you gotta do is say my name.*

```console
$ beetleblood
zsh: command not found: beetleblood
$ beetleblood
zsh: command not found: beetleblood
$ beetleblood

  🪲🩸 IT'S SHOWTIME
  Three attempts. Zero changes.
  And somehow this time it worked.
  Please don't take this as a lesson.
```

The first two errors are fake. The third call adds one line to your `.zshrc`, and he's there the next time you open a terminal. To skip the show, add the line yourself:

```sh
eval "$(beetleblood init zsh)"
```

## Live with him

| Command | What it does |
| --- | --- |
| `beetleblood` | Checks that he's there. He is |
| `beetleblood beetleblood beetleblood` | Banishes him from this shell, or brings him back |
| `beetleblood --best-behavior` | Makes him nice in every shell |
| `beetleblood --worst-behavior` | Undoes that |
| `beetleblood --demo` | Shows you strike nine without installing anything |
| `beetleblood uninstall` | Removes his line from `.zshrc` and his settings. Works the first time |

He heckles on every third failure in a row. On the ninth, he comes out in person.

![Beetleblood on stage after nine failures, still pointing at port 3000](docs/strike-nine.png)

Being nice costs him something.

![The same scene on his best behavior, cheerful and drained of all color](docs/best-behavior.png)

About one time in twenty, `beetleblood --help` claims he isn't installed, then prints the real help. He only lies to people at a terminal. Scripts get straight answers.

## What he knows

**Strikes.** The same command has to fail three times in a row. A success, a different command, Ctrl-C or Ctrl-Z resets the count, which lives in your shell and is never saved.

**Files changed.** He looks at tracked and untracked files in the current Git repository and counts those that changed after the first attempt started and before the last one did. He can't see ignored files such as `.env`, or changes to your environment. Outside a repository, he leaves this out.

**Ports.** If your command names a port, he asks [Vampire](https://github.com/voidwell-dev/vampire) who has it. If you run the command through [Coroner](https://github.com/voidwell-dev/coroner), he can also find the port in its error.

**Music.** With [Murmur](https://github.com/voidwell-dev/murmur) installed and `MURMUR_CUES=1` set, failures play [a sour note](https://raw.githubusercontent.com/voidwell-dev/murmur/main/docs/strike.wav), heckles get [a sting](https://raw.githubusercontent.com/voidwell-dev/murmur/main/docs/sting.wav), and strike nine gets [the organ](https://raw.githubusercontent.com/voidwell-dev/murmur/main/docs/beetleblood.wav).

All three are optional.

## Development

```sh
blood test
blood check
blood lint beetleblood
```

Tested on Apple Silicon macOS with zsh 5.9.

## License

[MIT](LICENSE) © 2026 Lucas de Bona Sartor.

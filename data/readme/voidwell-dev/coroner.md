<div align="center">

# Coroner

**Put it in front of a command. If the command dies, find out why.**

[Install](#install) · [Beetleblood](https://github.com/voidwell-dev/beetleblood) · [Murmur](https://github.com/voidwell-dev/murmur) · [Vampire](https://github.com/voidwell-dev/vampire)

![Coroner's report for bun, killed by SIGKILL at 03:14:07 and survived by node, which still holds port 3000](docs/coroner.png)

</div>

Coroner runs your command, stays out of the way and reports what happened if it fails. It's written in [Blood](https://github.com/anomalyco/blood).

An ordinary failure gets one line:

```console
$ coroner bun test
...
coroner: bun, exit code 1 after 2m 4s, peak 11 MiB. More: coroner --last
```

You get the full certificate when something was killed, or when it left processes running.

## Install

You need [Blood 0.0.19](https://github.com/anomalyco/blood/releases/tag/v0.0.19) and its [build prerequisites](https://github.com/anomalyco/blood/tree/v0.0.19#get-started).

```sh
git clone https://github.com/voidwell-dev/coroner.git
cd coroner
blood pkg fetch
blood build -o ./coroner
cp coroner ~/.local/bin/
```

If `~/.local/bin` isn't on your `PATH`, copy it to a folder that is.

## Use

```sh
coroner bun dev         # run a command
coroner --last          # read the latest report in full
coroner --last --json   # the same report as JSON
coroner --demo          # see a sample case
```

Your command keeps stdin and stdout, and Coroner exits with the command's own status. A command that succeeds gets no report. Ctrl-C gets one only if something survived it.

## Read a report

| Field | What it tells you |
| --- | --- |
| Deceased | The program you ran. |
| Time of death | When it ended, and how long it had been running. |
| Cause | The exit code or signal. Shells report a child killed by a signal as 128 plus its number, so 137 usually means `SIGKILL`. |
| Peak memory | The most memory any single process used, not the whole tree. |
| Last words | Up to three lines of stderr, starting at the last one that mentions an error. The JSON keeps up to eight. |
| Survived by | Processes the command started and left running. With [Vampire](https://github.com/voidwell-dev/vampire) installed, you also see their ports. |

Coroner can name the signal but not the killer. A `SIGKILL` could be the system running out of memory, or you.

## Limits

- Stderr passes through Coroner, so some programs stop coloring their errors.
- A process that moves to its own session, as a daemon does, isn't counted as a survivor.
- A survivor that keeps writing to stderr can be stopped by the closed pipe.
- Reports are saved to `~/.local/state/coroner/last.json`, readable only by you. They leave out command arguments but include the last words, so check those before you share one.

With [Murmur](https://github.com/voidwell-dev/murmur) installed and `MURMUR_CUES=1` set, [a bell tolls](https://raw.githubusercontent.com/voidwell-dev/murmur/main/docs/coroner.wav) for each certificate.

## Development

```sh
blood test
blood check
blood lint coroner
```

Tested on Apple Silicon macOS.

## License

[MIT](LICENSE) © 2026 Lucas de Bona Sartor.

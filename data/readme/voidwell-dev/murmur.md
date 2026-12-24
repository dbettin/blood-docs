<div align="center">

# Murmur

**Turn a log into quiet music, and hear the bug from another window.**

**[▶ Listen to this](https://raw.githubusercontent.com/voidwell-dev/murmur/main/docs/storefront.wav)** · [Install](#install) · [Beetleblood](https://github.com/voidwell-dev/beetleblood) · [Coroner](https://github.com/voidwell-dev/coroner) · [Vampire](https://github.com/voidwell-dev/vampire)

![Murmur's demo: ordinary log lines play white notes on a scale, and one error breaks out of it in red](docs/murmur.png)

</div>

```sh
bun dev 2>&1 | murmur
```

Your log prints as usual while Murmur plays along. Ordinary lines all come from one scale, so they always sound fine together. Errors get the notes the scale leaves out. It's written in [Blood](https://github.com/anomalyco/blood).

## Install

You need macOS, [Blood 0.0.19](https://github.com/anomalyco/blood/releases/tag/v0.0.19) and its [build prerequisites](https://github.com/anomalyco/blood/tree/v0.0.19#get-started).

```sh
git clone https://github.com/voidwell-dev/murmur.git
cd murmur
blood pkg fetch
blood build -o ./murmur
cp murmur ~/.local/bin/
```

If `~/.local/bin` isn't on your `PATH`, copy it to a folder that is.

## Use

```sh
bun dev 2>&1 | murmur               # listen to stdout and stderr
tail -f server.log | murmur         # listen to a running server
murmur --wav night.wav < night.log  # save a log as a track
murmur --demo                       # hear a sample
```

| You hear | It means |
| --- | --- |
| A low double beat | The stream is open. |
| A pluck with a faint echo | A line arrived. |
| The same few notes repeating | The same lines are repeating. |
| Two notes that clash | A line mentioned an error. |
| One long, high note | The stream closed. |

## How it picks a note

The same kind of line always plays the same note. Murmur ignores digits, because otherwise every timestamp and request ID would change the tune.

```text
GET /health 200         C5
GET /health 500         C5
error: GET /health 500  B♭3 + E♭4
```

That also means it can't tell a 500 from a 200. It listens for words such as `error`, `panic` and `failed`, so it hears trouble when your log says so in words.

Up to three notes play every 150 ms, however fast the log scrolls. An error always gets through.

## Themes

| Command | When it plays |
| --- | --- |
| [`murmur --cue strike`](https://raw.githubusercontent.com/voidwell-dev/murmur/main/docs/strike.wav) | A command fails |
| [`murmur --cue sting`](https://raw.githubusercontent.com/voidwell-dev/murmur/main/docs/sting.wav) | [Beetleblood](https://github.com/voidwell-dev/beetleblood) heckles you |
| [`murmur --cue beetleblood`](https://raw.githubusercontent.com/voidwell-dev/murmur/main/docs/beetleblood.wav) | Beetleblood walks on |
| [`murmur --cue coroner`](https://raw.githubusercontent.com/voidwell-dev/murmur/main/docs/coroner.wav) | [Coroner](https://github.com/voidwell-dev/coroner) signs a certificate |
| [`murmur --cue vampire`](https://raw.githubusercontent.com/voidwell-dev/murmur/main/docs/vampire.wav) | You ask for it |

Set `MURMUR_CUES=1` in your shell to let the other tools play theirs. It's off by default because one of them is a pipe organ. Every theme except `strike` silences any running Murmur until it's done.

## Development

```sh
blood test
blood check
blood lint murmur
```

`speaker.c` connects the synth to macOS audio. Everything else is Blood.

## License

[MIT](LICENSE) © 2026 Lucas de Bona Sartor.

<div align="center">

<img src="docs/assets/banner.png" alt="Splatter" width="100%">

**A live forensic wall for your vibecoding session. Written in [Blood](https://github.com/anomalyco/blood).**

[Install](#install) · [Use it](#use-it) · [Claude Code skill](#claude-code-skill) · [What it counts](#what-it-counts)

[![ci](https://github.com/mateussfernandess/splatter/actions/workflows/ci.yml/badge.svg)](https://github.com/mateussfernandess/splatter/actions/workflows/ci.yml) [![made in Blood](https://img.shields.io/badge/made%20in-Blood-dc1f3a?labelColor=0a0a0a)](https://github.com/anomalyco/blood) [![MIT](https://img.shields.io/badge/license-MIT-8a8a8a?labelColor=0a0a0a)](LICENSE)

</div>

<img src="docs/assets/demo.gif" alt="Splatter following a session live" width="100%">

<div align="center">

**[▶ Watch the film](docs/splatter.mp4)**, 25 seconds, with sound. [A Blood program](film/src/story.blood) drew it and played it.

</div>

You asked for a small fix. Forty minutes later the agent has touched seventeen files. Splatter opens beside your Claude Code session and shows where the blood is.

- **Every edited file is a stain.** It grows with each edit, stays wet while the agent works on it and dries when the agent moves on.
- **Failing tests bleed from the ceiling.** They stop when the tests pass.
- **Vitals.** One heartbeat for every tool call. No calls, flatline.
- **Slides.** One glass slide for each commit. Every good analyst keeps a collection.
- **Posters.** Press `p` and the wall becomes a 1600x900 PNG, ready to post.

The same file always leaves the same stain: its shape comes from its path.

## Install

Download the archive for your system from [Releases](https://github.com/mateussfernandess/splatter/releases) and put `splatter` somewhere on your `PATH`. There is nothing else to install.

Or build it, with [Blood](https://github.com/anomalyco/blood#get-started) 0.0.21:

```sh
git clone https://github.com/mateussfernandess/splatter
cd splatter
blood pkg lock
blood build splatter.main -o splatter
```

Use a terminal with 24-bit colour, such as Windows Terminal, iTerm2, Ghostty, kitty or WezTerm.

## Use it

Try it without a session:

```sh
splatter demo
```

Then, in a second terminal, in the folder where Claude Code is running:

```sh
splatter
```

| Command | What it does |
|---|---|
| `splatter` | Follows this folder's newest session, or the newest of all if this folder has none |
| `splatter demo` | Follows a made-up session |
| `splatter report` | Prints the case as text |
| `splatter poster out.png` | Saves the wall as a PNG |
| `splatter frame --size 140x42` | Prints one frame in colour and exits |

Keys: <kbd>↑</kbd> <kbd>↓</kbd> pick evidence, <kbd>tab</kbd> next session, <kbd>p</kbd> poster, <kbd>q</kbd> quit.

## Claude Code skill

```
/plugin marketplace add mateussfernandess/splatter
/plugin install splatter@splatter
```

Then ask for "splatter" to open the wall beside your session, or for "an autopsy of this session" to have Claude read the report and tell you what went wrong. The skill needs the `splatter` program on your `PATH`.

## What it counts

<img src="docs/assets/wall.png" alt="The wall with failing tests" width="100%">

Splatter reads the transcripts Claude Code writes to `~/.claude/projects`. **It only reads them, and it never uses the network.**

- **Edits** come from the edit tools, and from shell commands that plainly write a file: `cat > file`, `tee`, `sed -i`. A script that writes files by itself leaves no stain.
- **Tests** are shell commands that run a known test runner (`pytest`, `npm test`, `cargo test`, `go test` and others). A run failed if its command failed, so `npm test | tail` hides a failure from Splatter as well as from you.
- **Tokens** are the ones the transcript reports, counted once per reply, subagents included.
- The transcript format isn't documented and may change. Lines Splatter can't read are skipped, and `splatter report` says how many.

## How it's made

<img src="docs/assets/languages.svg" alt="Languages: Blood 100%" width="420">

GitHub can't say it yet, so we will.

All of it is Blood: the transcript reader, the terminal, the lighting and the PNG. Each stain is a height map of soft-joined shapes, lit from the top left and dithered down to eight inks. There is no C and no graphics library.

```sh
blood test     # the tests
blood check    # types and ownership
```

### The film

[`film/`](film) is a program too. It draws 1,512 frames, reuses the wall and the real panel, composes the music with Blood's `audio` package, encodes the picture with its `ffv1` package and writes the video file. On four cores that takes 30 seconds:

```sh
blood build film.main -o film-maker
./film-maker splatter.mkv
```

The result is lossless and 600 MB, so FFmpeg squeezed it into the MP4 above. That is the only step that isn't Blood.

Blood is early pre-alpha, so expect this to need changes when the language moves.

See also [Drawblood](https://github.com/mateussfernandess/drawblood), a snipping tool for Windows, also in Blood.

## Not affiliated

A fan project with a nod to a certain blood-spatter analyst from Miami. Not affiliated with Anomaly, Anthropic or the owners of any TV show. [MIT](LICENSE).

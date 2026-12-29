# Cuelight

[![Four moments of one film: a sunny table, everything on the floor, everything floating, and the name Cuelight in lamplight](examples/lines/lines.jpg)](examples/lines)

Drop-in viral launch & hackathon video toolkit for agents. One native program draws 2D and path-traced 3D, composes and masters the sound, renders, and checks the finished film, all from one cue sheet. It is written in [Blood](https://github.com/anomalyco/blood) and draws on the GPU: no browser and no Blender.

## Install & Verify

Needs an Apple Silicon Mac, Blood 0.0.23, `ffmpeg` and `uv`. Blender 5.3 is only for the optional character shots of `cue stage`. `bun`, `hyperframes` and `ba` are only for films made with the older browser engine; `agent-browser` captures live pages. `cue doctor` reports what is missing.

```bash
# Blood: https://github.com/anomalyco/blood#install
curl -fsSLO https://github.com/anomalyco/blood/raw/HEAD/tools/install/install.sh && sh install.sh

git clone https://github.com/Chinteyley/Cuelight ~/code/launch
mkdir -p ~/.agents/skills ~/.claude/skills ~/.local/bin

# link the skills and the CLI to the clone, so a pull updates both
for s in cuelight x-post; do
  ln -sfn ~/code/launch/skills/$s ~/.agents/skills/$s
  ln -sfn ../../.agents/skills/$s ~/.claude/skills/$s
done
ln -sfn ~/code/launch/studio/cue ~/.local/bin/cue   # must be on PATH; builds itself on first use

cue doctor
cue render ~/code/launch/examples/lines   # the film above, from its code: about 20 minutes on an M-series Mac
```

Cuelight used to be called Launch Studio. `studio/launch` still runs it, and the folder, `LAUNCH_*` settings and `~/.config/launch` keep that name so nothing you have moves.

Keys stay outside the repo: `ELEVENLABS_API_KEY` (or `~/.config/launch/secrets.env`) for generated music, SFX and voice, and `TINKER_API_KEY` (or `~/.config/tinker/api_key`) for `x-post`.

## Drop-in Workflow

```bash
# 1. Scan any project repo or screen recording -> brief.json + sourced facts.md
cue intake /path/to/your-project --out ~/code/launch/films/my-project

# 2. Scaffold a film: cues.json + scene/scene.blood
cue new my-project --bpm 112.5 --style organic --size 1080x1350

# 3. Compile cues.json -> cues.resolved.json + soundtrack.wav + telemetry
cue audio ~/code/launch/films/my-project

# 4. Look while you draw (about a second each), then render 60fps with motion blur
cue parts kit
cue still ~/code/launch/films/my-project win.1+0.4
cue sheet ~/code/launch/films/my-project win.1..win.1+0.6/12
cue render ~/code/launch/films/my-project

# 5. Run decoded-MP4 Video QA + AV-Sync transient verification
cue qa ~/code/launch/films/my-project

# 6. Export frame-0 X thumbnail + post-brief.md for x-post
cue ship ~/code/launch/films/my-project

# Study a reference edit: cuts vs beat, match cuts, sound leads, bridges -> studies/<name>/
cue study ref.mp4 [--bpm 120] [--crop 0,0,1,0.5]

# Sound: palettes, fitted/generated music, signature SFX, voiceover (ElevenLabs needs ELEVENLABS_API_KEY)
cue palettes
cue instruments          # once: the recordings the live- palettes play
cue track <dir> song.mp3
cue gen music <dir> --prompt "warm lofi, Rhodes"
cue gen sfx "soft cardboard thud" --out <dir>/assets/sfx/thud.wav
cue voice <dir>

# Mascots: a real dance from a motion library or a video, fitted to any character (references/mascot.md)
cue act dance.bvh --from 4 --to 8 -o <dir>/assets/dance.act
```

`cue qa` also writes editorial reads that never gate: `qa-seams.png` (every join, before | after), `qa-strip-feed.png` (the strip after X's 480×600 re-encode), and `.build/qa-foley-solo.mp4` / `.build/qa-phone.mp4` listening previews. The editing rules they check live in `skills/cuelight/references/editing.md`.

## Layout

- `skills/cuelight/` — main drop-in skill + references (`av-lock.md`, `editing.md`, `sound.md`, `type.md`, `x-launch.md`, `hackathon.md`, `soul.md`, `native.md`, `capture.md`)
- `skills/x-post/` — companion human-voice X post writer
- `studio/` — the engine: `cues`, `audio`, `draw` (2D canvas and video), `world` (3D), `kit` (ready-made parts), `film`, `qa`, `cli`; rules for working on it are in `studio/AGENTS.md`
- `engine/` — the older browser engine, kept for films that have `assets/scene.js`, and the Python scripts both use
- `examples/lines/` — the launch film above: its cue sheet, its scene and its sound
- `films/`, `studies/` — generated film workspaces and reference studies (local only, ignored by git)

## License

[MIT](LICENSE). Sounds, instruments, motion and models that scripts download keep their own licences, listed in `engine/sound/SOURCES.md`, `engine/stage/library/SOURCES.md` and `studio/audio/archive.blood`.

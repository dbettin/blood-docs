# Git Dusk

Turn 52 weeks of Git history into a pixel skyline. Each foreground tower is a week, oldest on the left. Zero commits leave a gap. Active weeks get a five-pixel base plus up to 71 pixels in proportion to the busiest week in that repo. The distant buildings and water are scenery.

![React, Bun and OpenCode skylines from the same 52 weeks](examples/git-dusk.png)

[Weekly counts and pinned revisions](examples/weeks.json) cover December 22, 2025 through December 20, 2026 UTC. These are commit counts, which depend on merge and squash practices. Colors are a palette choice.

## Run

Build with [Blood](https://blood-lang.org/) 0.0.19 and put this directory on your PATH.

```sh
blood build --release -o dusk
export PATH="$PWD:$PATH"
git dusk
git dusk --ppm > skyline.ppm
git dusk --counts
```

Run inside any Git repository with Bash and a truecolor terminal at least 104 columns wide. The default view samples the 416 × 136 pixel image into 104 × 17 terminal cells. Use `git dusk --wide` for 208 × 34 cells, or `git dusk --wide lagoon` to choose a palette. Both views assume a cell twice as tall as it is wide. PPM is a lossless image you can convert with `magick skyline.ppm skyline.png`. Counts are a single CSV row.

The wrapper streams committer timestamps from `git log --format=%ct HEAD`, including merges. It uses only reachable history available locally. Shallow clones can omit older weeks. The window ends at the current Unix second (exclusive). Set `DUSK_END=1797811200` for the 52 seven-day periods ending at midnight UTC on December 21, 2026. For a fixed revision, pipe `git log --format=%ct REV` to `dusk 1797811200 --ppm`. No network access is needed.

## Verification and performance

Run `blood check && blood lint && blood test` and build as above. Run `python3 verify.py` to check the histogram against an independent implementation, exercise malformed input, and compare every ANSI color with the corresponding image pixel for all three palettes. Try `git dusk --ansi lagoon` or `git dusk --ppm ember > sunset.ppm`.

[Local results](examples/benchmark.txt) are medians of 31 fresh processes per case on Linux x86-64, Intel i9-9900K. Run `python3 verify.py --bench` to reproduce with deterministic synthetic input. Times include process startup, piped input and output capture. They exclude Git traversal and terminal display. This is a standalone renderer with no upstream compatibility suite or speed comparison.

## Recreate the poster

Build the binary first. Put clones of [React](https://github.com/facebook/react), [Bun](https://github.com/oven-sh/bun) and [OpenCode](https://github.com/anomalyco/opencode) in a common folder under the names `react`, `bun` and `opencode`. Each needs the pinned revision and its history for the interval. From this project run the following with Node.js and npm.

```sh
cd examples
npm install --no-save --package-lock=false @napi-rs/canvas@1.2.1 @fontsource/space-grotesk@5.3.1 @fontsource/ibm-plex-mono@5.3.2
node poster.cjs /path/to/clones
```

The script verifies the weekly counts before laying out the three Blood renders and adding labels. Inspired by [Jayan Ratna’s terminal pixel art demo](https://x.com/jayanratna/status/2135615590132060389).

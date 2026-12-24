# yt-blood

A Blood-native rewrite of `yt-dlp` and YouTube transcript tooling: one binary,
`yt-blood`, for downloads and transcripts, built for both humans and agents.

The target is feature parity with real `yt-dlp` and transcript use. Behavior is
verified against captured upstream fixtures, not guessed. Current gaps are listed
below and updated in every phase PR.

## Status

P00 (plan and workspace gate) and P01 (CLI contract) are implemented. The binary
`yt-blood` provides pipeline-oriented help, version output, deterministic
`capabilities --json`, top-level download/transcript routing, and stable exit
codes. Media download and transcript pipelines are still planned; invoking them
now fails with a clear gap error.

- Implementation plan: [`TODO/plan.md`](TODO/plan.md)
- Unplanned ideas: [`TODO/ideas.md`](TODO/ideas.md)
- Decision and verification log: [`decisions.tsv`](decisions.tsv)

## Requirements

- Blood toolchain, verified with `blood 0.0.22`.
- No Python or Node runtime is used for the CLI, library, scripts, or tests.
- ffmpeg and external download helpers are optional runtime tools with explicit
  capability detection and actionable errors.

## Build and checks

```sh
blood check
blood lint
blood test
blood build app.main -o ./yt-blood
git diff --check
```

The built binary and the local `.blood` store are ignored. `package.lock` is kept
when dependencies are added.

## Target usage

```sh
yt-blood URL...                         # download with smart defaults
yt-blood transcript URL_OR_ID...        # fetch transcript with smart defaults
yt-blood --json ...                     # deterministic JSON on stdout
yt-blood --help                         # pipeline-oriented help
yt-blood --version                      # print version
yt-blood capabilities --json            # machine-readable feature report
```

Result data goes to stdout; progress, diagnostics, and errors go to stderr. Stable
exit codes are `0` success, `1` expected runtime or partial failure, `2` usage or
configuration error, and `101` internal invariant failure. The P01 CLI shell
implements these streams, exits, help, version, and capabilities; the download and
transcript pipelines are planned and currently fail with an explicit gap error.

## Parity gaps

Parity status is tracked honestly until each feature lands. Anything not listed as
implemented is a gap.

| Area | Status | Gaps and risks |
| --- | --- | --- |
| Download CLI and options | P01 CLI shell; planned P02-P16, P33, P38 | Top-level modes, global flags, help, version, capabilities JSON, and exit codes exist. Option parser, config, and download pipeline are not implemented; invoking a download target fails with a clear gap error. |
| Networking, cookies, proxy, TLS | Planned P07-P11, P34 | No HTTP, config, cookie, or auth behavior is implemented. Blood TLS/crypto APIs are pre-alpha and unaudited in the 0.0.22 docs; P09 and P28 must validate them before depending on them. |
| Format selection, filtering, templates | Planned P12-P16 | No selectors, templates, playlist filters, or output naming exist yet. |
| Extractors | Planned P17-P23, P35-P37 | No extractor is implemented. Only pilot extractor waves are scheduled so far; the long-tail catalog must be added wave by wave with offline fixtures and documented gaps. |
| JavaScript challenges | Planned P19-P20 | No bounded JS interpreter or signature/n-parameter handling exists yet. |
| Transcripts | P01 transcript shell; planned P23-P26 | The `transcript` mode and help exist, but transcript selection, fetch, parsing, translation, and formatters are not implemented; invoking it fails with a clear gap error. |
| HLS, DASH, fragments, media processing | Planned P27-P33 | No manifest parsing, fragment fetching, ffmpeg integration, sidecars, or postprocessing exists yet. |
| Plugins, library facade, automation, updates | Planned P35, P38 | No extension boundary, library usage, batch mode, compatibility aliases, or update behavior exists yet. |

When upstream behavior is not reproduced, the CLI must fail with a clear error and
the gap must be added to this table in the same PR.

## Repository rules

See [`AGENTS.md`](AGENTS.md). Work only on planned phases, land one phase per PR,
run all four Blood checks before pushing, and record decisions and verification
evidence in `decisions.tsv`.

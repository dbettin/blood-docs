# blood-spec-conformance

A conformance harness for the Blood ownership checker, built as a
community contribution. It does not claim the checker is broken; it
publishes, reproducible and per toolchain release, what the checker
does versus what the language's own ownership specification says.

## What this is

Blood ships an ownership specification
([docs/features/ownership-spec.md](https://github.com/anomalyco/blood/blob/dev/docs/features/ownership-spec.md))
with sixteen rules and twenty-four executable examples
(`docs/features/examples/ownership-spec/`). Upstream also records which
examples are refused on purpose, in the `unloaded` list of
`docs/package.blood`.

This repository vendors those examples (MIT, © Anomaly; unmodified) and
runs `blood check` on each of them with a chosen toolchain. Every file
has an expected verdict (accept or refuse) derived from upstream's own
records and the spec text. The harness prints a matrix. Where the
checker disagrees, that row is a **divergence**: either the checker
accepts something the spec forbids, or it refuses something the spec
allows, or upstream's unloaded list has drifted from the checker.

Divergences are not accusations. The language is pre-alpha and its own
documentation says the ownership checker has known gaps and that rule 15
is a design that is not built. The point of a published matrix is that
Anomaly can see, per release, exactly where conformance stands, and the
community can see what is and is not safe to rely on today.

## Layout

```
corpus/spec/            the 24 upstream examples, verbatim, unmodified
corpus/probes/          adversarial probes beyond the spec's examples,
                        with PROBES.md recording intended rule vs
                        observed verdict; gaps go to corpus/gaps/ only
                        if a program compiles AND misbehaves
harness/expected.tsv    file -> expected verdict, with the rule it demonstrates
harness/unloaded.tsv    upstream's unloaded list, as a cross-check column
harness/run.sh          runs blood check per file; living report goes OUTSIDE
                        the repo (default ~/.cache/blood-spec-conformance)
harness/run.sh --snapshot
                        also writes reports/<toolchain>.md, the committed
                        per-release matrix
reports/                committed conformance snapshots, one per release
TRACKER.md              cross-release summary: one row per toolchain run
```

The harness keeps its blood store and its living report outside the
repository on purpose, so the tree stays clean and needs no .gitignore
for local artifacts. `corpus/spec/package.blood` exists only so that
per-file checks have a package context; it unloads nothing.

## Running it

```sh
export PATH="$HOME/.blood/bin:$PATH"
harness/run.sh              # living report, path printed at the end
cat ~/.cache/blood-spec-conformance/REPORT.md
```

To test another toolchain without switching the default:

```sh
BLOOD=~/.blood/toolchains/v0.0.19/bin/blood harness/run.sh
```

To publish a release matrix, run with `--snapshot` (it writes
`reports/<toolchain>.md`) and add a row to TRACKER.md with the
toolchain version, the date and the divergence count.

## What counts as a gap worth writing up

A divergence where the checker **accepts** a program that the spec says
must be refused, and where a runtime effect shows the program is
unsound, is a gap: it gets a folder under `corpus/gaps/` with a minimal
repro, the observed behavior, and what could go wrong. A divergence
where the checker is merely stricter than the spec (refuses something
the spec allows) is recorded in the report and TRACKER, but it is a
usability finding, not a soundness one, and is labelled as such.

## License and attribution

The corpus is vendored from
[anomalyco/blood](https://github.com/anomalyco/blood), MIT License,
© Anomaly. The specification text belongs to Anomaly; this repository
quotes and runs it, it does not replace it. Harness and analysis are
MIT OR Apache-2.0, © 2026 Albert Folch.

Community project. Not affiliated with or endorsed by Anomaly.
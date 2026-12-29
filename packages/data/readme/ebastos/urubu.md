# Urubu

Official homepage: [urubu.f-3.xyz](https://urubu.f-3.xyz)

Urubu is a local code health checker for Blood. It combines compiler
reachability and dependency data with token-based source checks and optional
Git analysis. It never runs the target application or its tests. The Blood
toolchain can update its own project store during a scan. Pass
`--read-only-store` on scan and query commands to forward Blood's
`--read-only-store` flag and fail closed if the store is missing or stale.

## Review a change

From a Blood project root, run `urubu review` for regressions against
HEAD. It includes nonignored new sources and returns 1 at warning severity
or above. Use `--staged` for the Git index or `--base REV` for a branch.
Working-tree `review` may run the live compiler and isolated base-tree
compiler concurrently on separate stores.

```sh
urubu review --format json-v2 --limit 10
urubu impact app.parse_header --format json
urubu similar --changed-since HEAD --format json
```

Replace `app.parse_header` with a symbol from the project. Read
`gate_reached` and `omitted_groups` before acting on a limited report.
To check a fix, run `urubu review --save FILE` **before editing** with a new
private file path, then `urubu verify FILE --format json` after the edit.
Verification uses the saved base tree, even if HEAD has moved.
`review --save` embeds validated base-tree compiler evidence (`schema_version`
2, keyed by `blood --version` and `base.tree`) so `verify` skips the cold
historical compiler build when the toolchain and tree match, falling back
transparently on toolchain changes or `schema_version` 1 snapshots.

## Install

Install the latest release for your platform:

```sh
curl -fsSL https://urubu.f-3.xyz/install.sh | sh
```

The installer supports Linux (x86_64, arm64), macOS (arm64) and Windows
(x86_64, under Git Bash, MSYS2 or Cygwin). It verifies the archive against
the release `SHA256SUMS.txt` and installs to `~/.local/bin`. Set
`URUBU_VERSION` to pin a version or `URUBU_INSTALL_DIR` to choose another
directory. Urubu still needs Blood on PATH. Release archives are also on
[GitHub](https://github.com/ebastos/urubu/releases).

## Build and run

Use Blood **0.0.26** on PATH. Git is needed for history and diff commands.
Use Git 2.45 or newer for historical comparisons and the development tests.
There are no other runtime dependencies. From this repository:

```sh
blood check
blood test
blood lint
blood build -o urubu
./urubu doctor
./urubu check .
./urubu complexity . --select C001
./urubu rules
./urubu explain D001
```

Use a package or workspace root, not an individual source file. To analyze
another project, pass its directory after the command. For example:

```sh
./urubu check ../blood-procnet --select D,C001
```

An example finding:

```text
procnet.blood:107: warning [C001] procnet.format_ipv6: Cyclomatic complexity (actual 21, limit 10)
```

This compares the measured complexity of 21 against the default limit of 10.
It does not mean the implementation is wrong. Inspect the decisions and
their test coverage before splitting a function.

## Using Urubu with AI agents

The [Urubu skill](.agents/skills/urubu/SKILL.md) guides agents through
scans, change reviews and fix verification. To use it in another Blood
project, copy the `.agents/skills/urubu/` directory from this checkout or
release archive into the project's agent skills directory. Make sure
`urubu` and `blood` are on PATH. If your agent does not discover skills,
point it directly at `SKILL.md`.

Example: “Use Urubu to compare my working tree with HEAD. Report only
regressions, flag any gaps in coverage and leave the files unchanged.”

## Commands

| Invocation | Result |
| --- | --- |
| `check [PATH]` | All ordinary checks. Running without arguments checks the current directory. |
| `dead`, `complexity`, `duplicates`, `architecture`, `smells` | Focus on one rule family. |
| `stats` | Show collected threshold metrics, including nonviolations and retained opt-in measurements. Not a quality gate or a complete symbol inventory. |
| `hotspots` | Churn and churn weighted by complexity for tracked files. |
| `diff REV [PATH]` | Findings in tracked files changed since REV. H006/H007 growth findings are opt-in. Equivalent to `check --changed-since REV`. |
| `diff REV [PATH] --compare` | Also compare complexity, duplication, dead code, contract and policy changes with the old tree. |
| `review [PATH] [--base REV]` | Grouped regressions against HEAD or REV. Use `--staged` for the index. |
| `review [PATH] --save FILE` | Record the working-tree review for later verification. |
| `verify FILE [PATH]` | Check which findings improved, worsened, appeared, disappeared or stayed the same. |
| `impact SYMBOL [PATH]` | Trace callers and references (`--kind calls\|types\|traits\|impls\|all`), entry points and tests. Use `--changed-since REV` in place of SYMBOL for changed definitions and new files. |
| `similar SYMBOL [PATH]` | Find related implementations. Use `--changed-since REV` in place of SYMBOL to inspect changed files. |
| `baseline create [PATH]` | Record current findings, normally in PATH/urubu-baseline.json. |
| `report [PATH]` | Deprecated alias for `check`, retained for transition. |
| `init [PATH]` | Create a minimal urubu.json without replacing an existing file. |
| `rules`, `explain ID`, `doctor` | List rules, explain one rule or print local tool versions. |

Run `./urubu --help` for options. Use `--select C,D001` for a family and a
single ID, `--ignore C003` to subtract a rule, and `--severity warning` to
hide info. An explicit selection can re-enable a disabled rule; ignore wins.
The command family still limits the results. Scans require valid compiler
data even for a source-only selection. The lexical scan includes test files
but skips hidden paths, symlinks, build, target, vendor and manifests.

## Configuration

The default is `urubu.json` at the analyzed root. Use `--config FILE` to
replace it. An example:

```json
{
  "project": { "exclude": ["generated/**", "**/*.gen.blood"] },
  "rules": {
    "C001": { "max": 12, "severity": "error" },
    "D002": "off",
    "R001": { "max": 59 },
    "M008": "info"
  },
  "architecture": {
    "boundaries": [
      { "from": "domain", "forbid": ["http", "database"] }
    ],
    "effect_boundaries": [
      {
        "in": "domain/**",
        "forbid_needs": ["std.sys.Fs", "std.sys.Net"],
        "forbid_fails": ["std.sys.IoError"]
      }
    ]
  }
}
```

Use positive integer maxima. A metric equal to its limit passes, so a clone
limit of 59 reports bodies of 60 tokens or more. Non-threshold rules take
severity only: info, warning, error or off. Patterns match path segments;
`*` stays within a segment, `**` crosses directories and `?` matches one
byte. Compiler module names are directory paths. Exclusions filter findings
and source indexing, not the project's compiler dependency graph. Effect
boundary patterns (`A008`) match dot-separated segments with `*`, `**` and `?`;
`forbid_needs` also catches `std.sys.Host` when a pattern matches any of its
13 included `std.sys.*` services. See [effect boundaries](docs/effects.md).

### Opt-in rules

C008, M001, M002, M003, M005, M006, M007, M008, H004, H006 and H007 are absent
from findings by default in project-wide commands. Enable them with
`--select` (an ID or family prefix), a non-`off` entry under `rules`, or by
running the focused family command. `--ignore` still wins; an explicit
selection still overrides a configured `off`. Focused commands request
their family's opt-in rules unless configured off or ignored, and
`--select` narrows the request: `urubu smells` includes M008, while
`urubu smells --select M008` reports only M008.

Stats retains measurements for C008, M002, M003, H004, H006 and H007 even when
their findings are not enabled. C008, M002 and M003 are collected by every scan.
Churn is collected when requested, for example `urubu stats --select H004`
or `urubu hotspots --select H004`. Growth needs a revision, for example
`urubu stats --changed-since HEAD~1`, and then includes H006/H007
measurements by default. Other opt-in rules contribute to stats only when
selected or enabled. Stats are measurements, not gate findings.

For a specific exception, place a comment on the target line or immediately
before the next line of code. Give exact rule IDs and a nonempty reason:

```blood
// urubu:ignore C001,C007 - Keep protocol transitions together for review.
```

## CI and regression checks

```sh
./urubu baseline create .
./urubu check . --baseline urubu-baseline.json --fail-on warning
./urubu diff HEAD~1 . --format json
./urubu check . --format sarif -o findings.sarif --fail-on never
```

Exit **0** means below the gate, **1** means findings at or above the gate,
and **2** means invalid usage, invalid data or failed analysis. Ordinary scans
gate at error. Review gates at warning and verify uses the saved gate.
`--fail-on never` disables only the findings gate. Baseline
creation records findings without applying a gate. Report and baseline paths
must be new files. To refresh a baseline, write to a different path, review
the changes and replace the old file yourself.

Baselines match rule, path, symbol or context, and occurrence within that
identity. They ignore line movement and let new or worse findings through.
Use comparable selections and thresholds. A changed file is not necessarily
a regression: diff compares tracked paths to a single Git tree, not two
compiler runs. Use `review` to include new sources without staging them.
Use a baseline to distinguish
existing problems from new ones. Churn uses available history, so shallow
clones can undercount it.

### Compare with an earlier revision

Ordinary diff reports current findings in changed files. To ask what
actually got worse, request historical checks explicitly:

```sh
./urubu diff HEAD~1 --compare
./urubu diff HEAD~1 --select H001,H002,H003,H008,H009,H010,H011,H016 --fail-on warning
./urubu diff HEAD~1 --select H012,H013,H014,H017 --fail-on warning
./urubu check . --changed-since HEAD~1 --select H003 --format json
```

Use the second and third commands for **only regressions**. The first also
reports ordinary findings. Selecting H alone does not reconstruct history.
H003 and H008 can report an unchanged file if its last production caller was
removed elsewhere. H012/H013/H014 compare compiler-validated public signatures,
effect/failure sets and public declarations. H017 compares package `caps` and
`test_caps` without treating an omitted `caps` field as an empty one. See
[historical contract checks](docs/contracts.md) for matching, ambiguity and
capability semantics. Use the same policy for both sides. Stage new files to
include them. When compiler-backed regressions are requested, the live compiler
and isolated base-tree compiler may run concurrently on separate stores.

Urubu reads one Git tree into a private temporary directory without
checking it out or running the target application. H001, H003, H008, H009,
H011 and H012-H014 share frozen compiler reports captured once for the
current tree and once for the historical tree, using an isolated historical
store. H002 alone reads historical tokens without typechecking them. H017
reads tracked manifests only and does not request a historical compiler.
Contract checks also validate manifest evidence and skip ambiguous symbols
instead of guessing. See [comparison
limits](docs/rules.md#comparison-limits) for unsupported trees. A refused
comparison exits 2, not a clean 0.

H009 reports a newly added function whose compiler cyclomatic complexity is
greater than the configured C001 maximum; equality passes. It uses tracked
paths and compiler-qualified symbols, skips existing names, same-name moves
and ambiguous symbols, and has no independent `max` setting. H001 handles
matched functions while H009 handles only new functions. Missing historical
compiler evidence is an error, not a clean result.

H011 compares the validated compiler module graph and outline definitions with
the historical snapshot under the current policy. It reports newly introduced
forbidden dependencies, newly introduced dependency cycles, and newly introduced
forbidden `needs`/`fails` requirements under `architecture.effect_boundaries`.
It canonicalizes cycle membership and reports project-relative module names.
Existing edges/cycles/effects and excluded endpoints, modules or files are not
findings. See [boundary history](docs/boundary-history.md) and
[effect boundaries](docs/effects.md).

H010 reports identifier-normalized clone growth, subtracting growth already
covered by exact H002 so the same copies are not reported twice. H016 is
informational: it reports previously identical routines that now differ but
retain at least 70% shared five-token logic. Both use the H002 source
inventory, skip ambiguous identities and include concrete related locations.
See [clone history](docs/clone-history.md). H016 does not fail warning or
error gates; use `--fail-on info` to gate on it.

`urubu review [PATH] [--base REV]` is the focused historical-regression
command. It defaults to `HEAD`, runs only enabled regression rules, and uses a
warning gate unless `--fail-on` is explicit. Unlike ordinary `diff`, review
also analyzes nonignored untracked Blood source files. The ordinary source
index skips hidden paths, symlinks, manifests and build output. H017 reads
package manifests separately. Review reports
only historical findings, never ordinary findings or growth metrics, and
exits 2 when the base cannot be resolved or no historical rule is enabled.
Project policy, rule selection, inline suppressions and baselines still apply.
Review never stages files or writes the Git index; use a full `check` when
untracked files also need ordinary checks.

Formats: human, grouped, JSON v1, JSON v2, SARIF 2.1.0, Markdown and standalone
HTML. The `report` command is a deprecated alias for `check`; Markdown and
standalone HTML output are deprecated as well. All three remain available
during the transition. Prefer human, grouped, JSON or SARIF for new
integrations. The legacy `--no-color` flag is still accepted but is no longer
listed in `--help`. `review` defaults to the grouped human report; explicit
`--format human` keeps the original flat text, `--format json` keeps the v1
contract and `--format json-v2` exposes grouped metadata. `--limit N` truncates
only grouped/`json-v2` output while retaining full-gate totals; zero means
unlimited. The flag is accepted only for those formats and for the `impact`
and `similar` query commands; v1 and legacy formats reject it. For automation
use `--format json`: the v1 object has schema_version, count and findings.
Each finding has rule, path, line, column, symbol, message, severity, actual
and limit. A zero coordinate means unknown. A zero limit means there is no
configurable threshold. Diagnostics go to stderr. Reports can contain source
comments, identifiers and paths; review before sharing. See
[grouped reports](docs/grouped.md) for grouping, provenance, related
locations and before/after evidence.

## Development

Enable the repository's pre-commit hook once per clone:

```sh
git config --local core.hooksPath .githooks
```

Every commit runs `git diff --cached --check` for whitespace errors and
conflict markers. For staged Blood or `urubu.json` changes, the hook copies
the index to a temporary directory, runs Blood check, lint and unit tests,
then builds Urubu from that snapshot. Unstaged edits stay out of the checks.
Blood may update its compiler store.

The staged build runs `urubu review --staged --fail-on warning`.
It checks the stage-zero Git index across all enabled historical regression
rules (complexity, duplication, reachability, boundary history, contract and
capability growth, and policy/suppression history). New warning- or error-level
regressions block the commit, as do failed checks or incomplete analysis.
Existing warnings alone do not, and informational findings (such as H016) do
not fail the warning gate. The first commit has no comparison base, so it uses
`urubu check .` instead.
To restore Git's default hook lookup, run `git config --local --unset core.hooksPath`.

Run the integration suites sequentially with Bash, Python 3, Git, Node and
Blood on PATH. They build the local checkout and use disposable projects.

```sh
bash tests/integration.sh
bash tests/advanced.sh
bash tests/impact.sh
bash tests/similar.sh
node --test tests/evaluation/*.test.mjs
node tests/evaluation/evaluate.mjs --urubu ./urubu
```

The [50-case evaluation](docs/evaluation.md) measures review accuracy and
latency on curated edits. The integration suites cover invalid code,
output safety, threshold equality, Git comparisons, contract regressions,
policy history and machine-readable reports. Use [the rule guide](docs/rules.md)
and [historical contract checks](docs/contracts.md) for implemented behavior
and limitations. [SPEC.md](SPEC.md) records the design contract.

From a source checkout, run `scripts/package.sh` to build a native release
archive and SHA-256 checksum under `dist/`. Pass a new directory to prepare
a second build of the same version. Nothing is installed or published.
The archive includes the executable, CLI guides, agent skill, MIT license
and security policy. Install the Blood compiler separately.
With Blood on PATH, extract the archive, run `./urubu doctor` in its directory,
then pass an explicit project root to `./urubu check`.

Pushing a `vX.Y.Z` tag that matches the `package.blood` version runs
`.github/workflows/release.yml`. It checks and tests the package, then builds
the same archive layout natively for Linux (x86_64, arm64), macOS (arm64) and
Windows (x86_64). It publishes them with `SHA256SUMS.txt` as a GitHub release.

## Policy history (H015)

`diff REV --compare` includes H015 policy-history checks, and
`diff REV --select H015` runs only that audit. H015 reports newly added
reasoned `urubu:ignore` directives and policy changes that disable checks,
lower effective severity, raise effective limits, add exclusions or remove
architecture boundaries or effect boundaries (`architecture.effect_boundaries`).
Inline directives are read from lexer comments, not
strings; moving the same suppression within one function is not a new
exception. The historical source inventory ignores the new exclusions, so a
new exclusion cannot hide the finding about itself. H015 is a warning, needs a
revision, and still honours explicit `--ignore`, `--select`, minimum
`--severity`, baselines and `--fail-on`.

H015's own policy cannot silence the audit: when H015 was enabled in the old
revision, a current `urubu.json` that sets it to `off` or `info` still leaves
the audit in the plan and its findings retain at least warning severity. If
H015 was already deliberately disabled in the old revision, it remains off.
An untracked `urubu.json` is read as the current policy, so relaxing it during
`review` cannot produce a clean result by disabling H015 or adding exclusions.
The same self-audit applies to `diff --compare`, `review`, `review --staged`,
`review --save` and `verify`.

See [docs/policy-history.md](docs/policy-history.md) for exact matching,
configuration comparisons and limitations.

## Impact queries

`urubu impact SYMBOL [PATH] [--kind calls|types|traits|impls|all] [--format json] [--limit N]`
and `urubu impact --changed-since REV [PATH] [--kind calls|types|traits|impls|all] [--format json] [--limit N]`
report bounded, deterministic callers and references from validated compiler
JSON. Single-symbol mode accepts qualified or unambiguous short names.
Change mode (`--changed-since REV`) compares canonical token fingerprints per
declaration in modified files (ignoring comments and whitespace) plus all
definitions in newly added or untracked nonignored `.blood` files, omitting
untouched siblings; its JSON includes `revision`, `target_count` and `targets`.
Both modes identify production/test callers, modules, entry points and
signatures, and never run the target application or tests. When `--kind` is
omitted, function targets default to `calls` and non-function definitions
(`struct`, `enum`, `type`, `refined`, `trait`, `effect`, `const`) default to
`all`; `scope.edges` records the first-hop edge kind used (`mixed` in change
mode when both function and non-function targets changed). The default caller
limit is 200 (maximum 1000); `scope.truncated` and `scope.complete` describe
coverage, and `scope.tests_executed` is always false. See
[docs/impact.md](docs/impact.md) for traversal, JSON and failure behavior.

## Similar queries

`urubu similar SYMBOL [PATH]` and
`urubu similar --changed-since REV [PATH]` report exact, renamed, near and
substantial partial token clones without running the target or its tests.
Change mode includes tracked changes and untracked nonignored files. The
default match limit is 100 (maximum 1000). JSON has one `matches` array with
`left`/`right` locations and match evidence, plus truncation metadata; it has
no duplicate findings or flat location fields. See
[docs/similar.md](docs/similar.md) for match bounds and failure behavior.

## Staged reviews

`urubu review --staged [--base REV]` reviews the exact stage-zero Git index:
staged sources, `urubu.json`, suppression comments and compiler evidence. It
never checks out files, runs filters, changes the index or reads unstaged edits
or untracked files. Unmerged entries, symlinks/gitlinks and unsafe manifests are
analysis errors. Grouped and `json-v2` coverage identify this as an index-only
scope; unstaged and untracked files are never reported as included. The staged
compiler and isolated base-tree compiler may run concurrently on separate
stores. See [docs/staged.md](docs/staged.md) for scope, limits and failure behavior.

## Saved review verification

`urubu review --save FILE` writes a new versioned snapshot of the review scope,
pinned base tree, policy, baseline, suppressions and stable finding identities.
`urubu verify FILE [PATH]` reruns that pinned review and reports `resolved`,
`improved`, `unchanged`, `introduced` and `worsened` findings in human or JSON
form. Verify fails closed on policy, baseline, coverage or suppression drift
and never overwrites the snapshot or changes source. `--save` is not supported with `--staged`. `--read-only-store` is not supported
with `review --staged` (which uses a disposable store) or `verify` (which uses
the scope recorded in the snapshot). See [docs/verify.md](docs/verify.md).

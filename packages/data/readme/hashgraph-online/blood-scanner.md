<h1 align="center">HOL Blood Scanner</h1>

<p align="center">Checks a Blood project for the things a reviewer would want to know before using it.</p>

<p align="center">
  <a href="https://hol.org/blood-lang">
    <img src="https://raw.githubusercontent.com/hashgraph-online/blood-scanner/main/assets/blood-scanner-hol.png" alt="Blood Scanner by HOL" width="960">
  </a>
</p>

<p align="center">
  <a href="https://github.com/hashgraph-online/blood-scanner/releases/latest"><img src="https://img.shields.io/github/v/release/hashgraph-online/blood-scanner?label=Release&color=dc1f3a" alt="Latest release"></a>
  <a href="https://github.com/hashgraph-online/blood-scanner/actions/workflows/ci.yml"><img src="https://github.com/hashgraph-online/blood-scanner/actions/workflows/ci.yml/badge.svg?branch=main" alt="CI status"></a>
  <a href="https://github.com/anomalyco/blood/releases/tag/v0.0.22"><img src="https://img.shields.io/badge/Blood-0.0.22-dc1f3a" alt="Blood 0.0.22"></a>
  <a href="https://hol.org/blood-lang"><img src="https://img.shields.io/badge/Browse-Registry-green" alt="Browse the HOL Blood registry"></a>
  <a href="https://github.com/hashgraph-online/blood-scanner/blob/main/LICENSE"><img src="https://img.shields.io/badge/License-Apache_2.0-blue.svg" alt="License: Apache 2.0"></a>
</p>

<p align="center">
  <a href="#github-action"><strong>Add the Action</strong></a>
  &nbsp;·&nbsp;
  <a href="#install">Install</a>
  &nbsp;·&nbsp;
  <a href="#what-it-checks">What it checks</a>
  &nbsp;·&nbsp;
  <a href="#the-result">The result</a>
  &nbsp;·&nbsp;
  <a href="https://github.com/hashgraph-online/blood-scanner/blob/main/docs/rules.md">All rules</a>
  &nbsp;·&nbsp;
  <a href="https://github.com/hashgraph-online/blood-scanner/issues">Report an issue</a>
</p>

It finds committed secrets, dependencies that can change, native code, risky workflows, missing tests and more in projects written in [Blood](https://github.com/anomalyco/blood), and gives a gate, a score out of 100 and every finding. The scanner is written in Blood too.

It only reads files. It never builds or runs the project it checks, never downloads anything, and writes nothing into the project's folder unless you ask for `lint --fix`.

[HOL's Blood registry](https://hol.org/blood-lang) shows its results on each project's trust page, and [Awesome Blood](https://github.com/hashgraph-online/awesome-blood) runs it on every submission.

> [!IMPORTANT]
> A clear result means these checks found nothing. It is not a security audit. Blood itself is pre-alpha, and its cryptography and TLS packages have not been audited.

## GitHub Action

Save this as `.github/workflows/blood-scan.yml`:

```yaml
name: Blood scan

on:
  push:
    branches: [main]
  pull_request:

permissions:
  contents: read

jobs:
  scan:
    runs-on: ubuntu-24.04
    timeout-minutes: 10
    steps:
      - uses: actions/checkout@11bd71901bbe5b1630ceea73d27597364c9af683 # v4.2.2
        with:
          persist-credentials: false
      - uses: hashgraph-online/blood-scanner@443edf412433fbae9a94c2fd556f967406726d08 # action-v0.2.1
        with:
          plugin_dir: .
          min_score: 0
          fail_on_severity: high
```

It fails on a high or critical finding. Raise `min_score` once you know your project's score.

For the other choices, follow [Add the scan to your project](docs/add-to-your-project.md).

The Action downloads one released scanner file, checks it against the digest in [`scanner-release.json`](scanner-release.json) at the commit you pinned, and scans once. The same pinned commit always runs the same file. It works on Linux (x86-64 and arm64) and macOS (arm64) runners, and stops if the digest is wrong or there is no file for the runner.

| Input | Default | |
| --- | --- | --- |
| `plugin_dir` | `.` | Folder to scan |
| `min_score` | `80` | Lowest score that passes |
| `fail_on_severity` | `high` | Severity that fails the step |
| `strict` | `false` | Fail on any finding |
| `format`, `output` | `text` | Report in the log, and a file to write it to |
| `profile` | `default` | Rules that must pass |
| `baseline` | | Accepted findings |
| `write_step_summary` | `true` | Add the report to the job summary |
| `upload_sarif`, `sarif_file` | `false`, `scan.sarif` | Send findings to GitHub code scanning. The job needs `security-events: write` |
| `report_to_hol` | `false` | Send the result to hol.org, see below |

Outputs: `result`, `gate`, `score` and `grade`. `result` is `passed`, `failed`, `partial` or `error`. Score and grade are empty when a scan has none, so read `result` and `gate` first.

### Send your result to HOL

Set `report_to_hol: true` and give the job `id-token: write`. After a push, the Action scans again as JSON and sends that report to hol.org: file paths, line numbers and findings, never file contents. It uses a short-lived GitHub token that names your repository and the digest of that one report, so there is no secret to store. Pull requests and private repositories are never sent, and a failed send does not fail your job.

HOL shows it as "Reported by the project". It does not change HOL's own result.

## What it checks

Every rule is in [docs/rules.md](docs/rules.md), with its severity, its weight, how to fix a finding, and a dangerous and a safe example.

| Area | Checks |
| :--- | :--- |
| **Security behaviour** | Committed credentials, invisible characters, unsafe workflows, shell commands, starting programs, unaudited cryptography |
| **Package conformance** | A readable manifest, a pinned compiler, a version, tests, a valid `blood-resource.json` |
| **Dependencies** | Pinned sources, a lock file that matches, look-alike names, a committed `.blood` folder |
| **Powers and native code** | Unsafe code, native libraries, dependencies with more powers than they use, compiled files |
| **Transparency** | README, licence, security policy |

`blood-scanner lint DIR` prints one line per finding. `lint --explain RULE` shows one rule and `lint --list-rules` shows all of them. `lint --fix` makes only changes that cannot break anything; today that is adding `.blood/` to `.gitignore`.

`blood-scanner verify DIR` runs only the package and dependency checks, and exits 1 when one fails.

Blood code is split into code, comments and text before the rules run, so naming `std.Unsafe` in a comment is not a finding. Findings in test code are shown at low severity and cost no points. A file only counts as test code when it holds tests and no shipped file uses it; its name alone is not enough.

Documentation can explain a finding. It never lowers its severity.

If a check is wrong about your code, [report the wrong finding](https://github.com/hashgraph-online/blood-scanner/issues/new?template=wrong-finding.yml).

[How often the rules are right](docs/calibration.md) lists the projects they were measured on, the one wrong high finding, and what the scanner is known to miss.

## Install

### Add it to a Blood project

```sh
blood pkg add github:hashgraph-online/blood-scanner@v0.2.1 --name blood_scanner --caps Fs
```

`--caps Fs` lets the library read files, which is all it asks for. See [Use it as a library](#use-it-as-a-library).

### Get the command

Files for Linux (x86-64 and arm64) and macOS (arm64) are on the [releases page](https://github.com/hashgraph-online/blood-scanner/releases). This gets the one for macOS and checks that this repository's release workflow built it:

```sh
gh release download v0.2.1 --repo hashgraph-online/blood-scanner --pattern blood-scanner-macos-arm64
gh attestation verify blood-scanner-macos-arm64 --repo hashgraph-online/blood-scanner
install -m 755 blood-scanner-macos-arm64 ./blood-scanner
```

### Build it yourself

The scanner is built and tested with one exact Blood version: `0.0.22`. Get it from the [Blood releases page](https://github.com/anomalyco/blood/releases/tag/v0.0.22), then:

```sh
git clone --branch v0.2.1 https://github.com/hashgraph-online/blood-scanner
cd blood-scanner
blood pkg fetch
blood build blood_scanner_cli.main --release -o ./blood-scanner
```

## Use

```sh
./blood-scanner scan <folder>
```

This is the scanner's result for its own code:

```console
$ ./blood-scanner scan .
Blood scan: 85/100 (B)
Gate: Clear. Confidence: high. Checked 101 of 101 files.

  Security behaviour: 44 of 51 points, weight 30
  Package conformance: 23 of 23 points, weight 20
  Source and dependency provenance: 29 of 29 points, weight 15
  Authority and native boundary: 24 of 24 points, weight 15
  Maintenance reliability: 0 of 1 points, weight 10
  Transparency: 10 of 10 points, weight 10

Powers:
  package blood_scanner_cli: Fs, Env, Stdio, Clock
  package scan_example: Fs, Stdio, Clock
  package blood_scanner_online: Process, Fs, Env, Stdio
  package blood_scanner: Fs
  ...

Findings: 22
  [medium] UNAUDITED_CRYPTO_USE cli/src/settings.blood:42
      Uses `std.crypto`.
  [medium] PROCESS_EXEC online/src/programs.blood:25
      Uses a `std.sys.Process` call.
  ...
```

It loses points for `std.crypto`, which it uses to fingerprint files, for the separate `blood-scanner-online` command, which starts `git` and `gh`, and for release history, which no scan of a folder can show.

### Flags

| Flag | Default | What it does |
| --- | --- | --- |
| `--format` | `text` | `text`, `json`, `markdown` or `sarif` |
| `--output`, `-o` | | Also write that report to a file |
| `--report FMT=FILE` | | Write one more report. Can be given several times, all from the same scan |
| `--min-score` | `0` | Fail below this score |
| `--fail-on-severity` | `none` | Fail on a finding of this severity or higher: `critical`, `high`, `medium`, `low` or `info` |
| `--strict` | off | Fail on any finding |
| `--baseline FILE` | | Accepted findings, see below |
| `--diff-base DIR` | | Folder with an earlier version. Powers that are new since then come first in the report |
| `--profile` | `default` | Rules that must pass, see below |
| `--config FILE` | | Read limits from a file, see below |
| `--trust-project-config` | off | Use the `.blood-scanner.toml` of the project you scan |
| `--repository`, `--commit`, `--package-path` | | What you scanned, recorded in the report |
| `--tool-commit` | | Commit the scanner was built from, recorded in the report |
| `--schema` | `v2` | `v1` writes the old report format until the next minor release |

### Profiles

| Profile | Requires |
| --- | --- |
| `default` | Nothing. The score and gate depend on the findings alone |
| `public-registry` | No credentials, hidden text or committed `.blood` folder; a readable manifest, pinned dependencies and a licence |
| `strict-security` | All of that, plus safe and pinned workflows, no shell commands, a matching lock file, no look-alike names, no compiled files, and no outside dependency that can read data and send it |
| `first-party` | Nothing more. It leaves out two rules that do not fit packages inside the Blood compiler's own repository |

A required rule that could not run counts as failed. Compare scores only between reports with the same profile; the report names it.

### Configuration file

```toml
[scanner]
profile = "public-registry"
min_score = 80
fail_on_severity = "high"
strict = false
baseline = "accepted.toml"
```

Pass it with `--config`. Flags win over the file, and `baseline` is read from the file's own folder. An unknown key is an error, and no key turns a rule off.

A `.blood-scanner.toml` inside the project you scan is ignored unless you add `--trust-project-config`, so a project cannot relax its own check. The report records which file was used and whether it came from the project.

### Exit codes

| Code | Meaning |
| --- | --- |
| 0 | The scan finished and every limit you set was met |
| 1 | A limit you set failed, or the gate is `blocked` |
| 2 | A flag, the folder, the configuration or the baseline file is wrong |
| 3 | Partial scan: something that matters could not be read, or there was nothing to check |
| 4 | The scanner itself failed, or could not write a report |

A partial scan never counts as a pass.

### Accepting a finding

List accepted findings in a TOML file and pass it with `--baseline`:

```toml
[[suppress]]
rule = "PROCESS_EXEC"
path = "src/runner.blood"
reason = "Starts the formatter the user configured"
owner = "tools team"
expires = "2027-06-30"
```

Every field is required, the path names one file, and the entry stops working after its date. A missing or invalid file is an error.

An accepted finding no longer fails your own run. It keeps its effect on the score, and every report shows it with the reason, owner and date, so a project cannot raise its public score by excusing itself.

## The result

**Gate** is the short answer.

| Gate | Meaning |
| --- | --- |
| `clear` | No high or critical finding, and nothing that matters was skipped |
| `review` | At least one high finding. The score cannot be above 69 |
| `blocked` | A critical finding, or a rule your profile requires failed or did not run. The score is 0 |
| `unknown` | Part of the project could not be checked. There is no score |

**Score** adds up six parts. A failed rule loses its points once, however many findings it has. A part with no rule that applies is left out.

| Part | Weight |
| --- | --- |
| Security behaviour | 30 |
| Package conformance | 20 |
| Source and dependency provenance | 15 |
| Authority and native boundary | 15 |
| Maintenance reliability | 10 |
| Transparency | 10 |

`score = floor(100 × sum(weight × earned / possible) / sum(weight))`

Grades: A from 90, B from 80, C from 70, D from 60, F below 60. A scan of a folder has no release evidence, so the maintenance part earns nothing and 90 is the highest score today.

**Confidence** says how much the scanner could see. The report lists everything it skipped, and why.

## Checks that go online

`blood-scanner` cannot reach a network or start a program; its manifest does not allow either. Checks that need to are a second command:

```sh
blood build blood_scanner_online.main --release -o ./blood-scanner-online
```

| Command | What it does |
| --- | --- |
| `verify DIR` | Asks each Git host whether the tags in `package.lock` still lead to the locked commits |
| `verify-release FILE --repo OWNER/NAME --tag TAG --workflow PATH` | Checks GitHub's attestation that this workflow built the file from the tagged commit, and that the release builds on the one before |
| `submit DIR` | Prints the [Awesome Blood](https://github.com/hashgraph-online/awesome-blood) entry from `blood-resource.json`. Sends nothing. With `--open-pr` it forks the list and opens the pull request |
| `doctor DIR` | Names what stops a project from being checked on your machine, with a fix for each |

It starts `git`, `gh` and `blood` directly, without a shell. Tag checks use https only and none of your Git settings or sign-ins. `verify-release` and `submit --open-pr` use your `gh` sign-in. Exit code 1 means a check failed, 2 a wrong argument, and 3 that something could not be checked.

## Powers

Blood code can only reach files, the network or other programs when its manifest allows it. The report lists what each package names in its code and what each dependency is given:

```text
Powers:
  package app: Fs
  app > http: Net, Fs, Clock (declared)
  app > http > tls: Net (granted)
```

| Word | Meaning |
| --- | --- |
| `declared` | `caps` in the manifest lists them |
| `granted` | A `Grant` passes them to something the dependency brings along |
| `inferred` | A package in the same project without `caps`, so this is what its code names |
| `none` | Fetched without `caps`, so the compiler gives it nothing |
| `unstated` | The manifest gives no `caps` and the scanner cannot tell what is needed |

A program whose `main` provides `std.sys.Host` shows all ten powers.

The JSON report also lists every place with unsafe code, native libraries, direct operating system calls or a compiled file, and whether a comment explains it.

To see what an update can do that the old version could not, scan the new one and point at a checkout of the old one:

```console
$ ./blood-scanner scan ./new --diff-base ./old
New powers since the base version: 1
  + dependency http of app now has Net (use the network) (package.blood:7)
```

New powers do not change the score. The code of dependencies from other repositories is not fetched, so the scanner can list what they are given but not say whether they need it.

## Reports

- `text` and `markdown` show the first 50 findings and say when there are more.
- `json` holds everything and follows [this schema](schemas/blood-scan-result.v2.schema.json). `integrity.resultHash` is the same for the same files, rules and options.
- `sarif` works with GitHub code scanning. Fingerprints do not depend on line numbers, so moving code does not reopen an alert.

No report holds a credential the scanner found, or the path of the folder on your computer.

Moving from the first format? See [what changed in version 2](docs/version-2.md).

## Use it as a library

`collect_snapshot` reads a folder and `scan_snapshot` judges what was read. The second one touches no files, so you can test your own code with a snapshot you made up. This program is in [`example/`](example/main.blood):

```blood
/// Uses the scanner as a library: scans the current folder and prints what was found.
namespace scan_example

pub fn main() -> u8 needs { std.sys.Fs, std.sys.Stdio, std.sys.Clock } fails { std.sys.IoError } {
    let snapshot = try { blood_scanner.collect_snapshot(".")? } catch {
        std.sys.IoError { .. } => {
            std.sys.Stdio.eprintln("cannot read this folder")
            return 2
        },
    }
    let now = std.sys.Clock.wall().ns
    let options = blood_scanner.ScanOptions { now_ns: if now < 0 { 0 } else { now.to_u64() } }
    let report = try { blood_scanner.scan_snapshot(move snapshot, options)? } catch {
        blood_scanner.ScanFault { why } => {
            std.sys.Stdio.eprintln(why)
            return 4
        },
    }
    for f in report.findings { std.sys.Stdio.write_out("${f.severity.label()} ${f.rule_id} ${f.file}:${f.line}\n")? }
    let gate = report.decision.gate.label()
    match report.decision.score {
        .Some(score) => std.sys.Stdio.write_out("$gate, $score/100\n")?,
        .None => std.sys.Stdio.write_out("$gate, no score\n")?,
    }
    0
}
```

A report also has `json()`, `markdown()`, `sarif()` and `text()`. To see every public name, run `blood map --sig "blood_scanner.*"`. Until version 1.0 a minor release may change the library.

## Development

The repository holds four packages: the `blood_scanner` library at the root, which has no system service but files, the command in `cli/`, the commands that go online in `online/`, and the library example in `example/`. Neither the library nor the command asks for the network or for starting programs, and CI checks that adding either one stops the build.

```sh
blood pkg fetch
blood check --all-errors
blood test
```

If linking fails on macOS with the 27.x SDK, set `SDKROOT` to an older SDK or `BLOOD_CC` to a Homebrew LLVM `clang`.

## License

Apache-2.0, see [LICENSE](LICENSE).

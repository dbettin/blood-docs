# tahlil

[![Check](https://github.com/AhmetSIRIM/tahlil/actions/workflows/check.yml/badge.svg)](https://github.com/AhmetSIRIM/tahlil/actions/workflows/check.yml)
[![License](https://img.shields.io/github/license/AhmetSIRIM/tahlil)](LICENSE)
[![OpenSSF Scorecard](https://api.scorecard.dev/projects/github.com/AhmetSIRIM/tahlil/badge)](https://scorecard.dev/viewer/?uri=github.com/AhmetSIRIM/tahlil)
[![OpenSSF Best Practices](https://www.bestpractices.dev/projects/18886/badge)](https://www.bestpractices.dev/projects/18886)

A blood test for your [Blood](https://github.com/anomalyco/blood) project: known vulnerabilities, and what
your packages are allowed to do.

> **Tip:** *tahlil* is the Turkish word for a lab test, most often a blood test (*kan tahlili*). You take one even when you feel fine, because some things do not show from the outside. A project is the same: its build can be green while a known vulnerability runs in its Blood. tahlil takes the sample and tells you what it found.

tahlil compares the Blood version and the packages of a project with the security advisories that their authors have
published on GitHub. It says what is known, where it is fixed, and what it could not find out.

```console
$ tahlil
Vulnerability #1: GHSA-hx98-jqvw-jc2w (high)
    `blood check` in a cloned repo can write through a planted link into the user's own files
  More info: https://github.com/anomalyco/blood/security/advisories/GHSA-hx98-jqvw-jc2w
  Found in:  Blood 0.0.22
  Fixed in:  0.0.23

...

Found 7 known vulnerabilities.
Checked Blood 0.0.22 and 7 packages.

This does not mean that the project is safe. tahlil only compares versions with the advisories
that Blood and the packages have published on GitHub. It does not look at the code.
```

## Install

Download the file for your computer from the [latest release](https://github.com/AhmetSIRIM/tahlil/releases/latest):
`tahlil-linux-x86_64`, `tahlil-linux-arm64`, `tahlil-macos-x86_64` or `tahlil-macos-arm64`. For example:

```sh
curl -fLO https://github.com/AhmetSIRIM/tahlil/releases/download/v0.1.0/tahlil-macos-arm64
curl -fLO https://github.com/AhmetSIRIM/tahlil/releases/download/v0.1.0/SHA256SUMS
shasum -a 256 --check --ignore-missing SHA256SUMS &&
  gh attestation verify tahlil-macos-arm64 --repo AhmetSIRIM/tahlil \
    --signer-workflow AhmetSIRIM/tahlil/.github/workflows/release.yml &&
  chmod +x tahlil-macos-arm64 &&
  sudo mkdir -p /usr/local/bin &&
  sudo mv tahlil-macos-arm64 /usr/local/bin/tahlil
```

On Linux, use `sha256sum` instead of `shasum -a 256`. The checksum shows that the download is complete. The attestation
shows that the release workflow of this repository built the file; this step needs the [GitHub
CLI](https://cli.github.com), logged in. The files are not signed for macOS, so macOS blocks a file that a browser has
downloaded. After the installation, `sudo xattr -d com.apple.quarantine /usr/local/bin/tahlil` allows it.

tahlil is one file. To ask GitHub, it needs `curl` on the computer that it runs on.

To build it yourself, install Blood in the version that `package.blood` names, then:

```sh
blood pkg fetch
blood build -o tahlil
```

## Usage

```sh
tahlil path/to/project
```

Without a folder, tahlil looks at the project in the current one. It reads the version from `toolchain` in
`workspace.blood` or `package.blood`, and finds these files as Blood does. If the project does not pin a version, tahlil
checks the Blood that is installed on your computer, and says so in the report. You can also name the one that you build
with:

```sh
tahlil --blood-version 0.0.22
```

Like Blood, tahlil also looks for the project in the folders above. Give `--within <checkout>` if you do not trust the
project, or if the checkout can be without one: the search then ends at that folder, and tahlil starts no `curl` or
`blood` from inside of it.

In GitHub Actions, on Linux or macOS with x86_64 or arm64:

```yaml
permissions:
  contents: read

jobs:
  tahlil:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - uses: AhmetSIRIM/tahlil@v0.1.0
```

The action downloads the published tahlil and compares it with a checksum that is part of the action. If they differ,
nothing is started. Name a commit instead of `v0.1.0` if you want that nobody can change the action. It takes two
inputs: `folder`, which has the manifest of the project or of one member of a workspace, and `token`, which only has to
read public data. The default is the token of the job; on another server than github.com there is none, so give one of
github.com for more requests. Where an error says `GITHUB_TOKEN`, it means this input. If the project does not pin a
Blood version, set up Blood outside of the checkout before this step, or the result is not complete. On your own runner,
`bash`, `curl` and the usual small programs have to be in `/usr/bin` or `/bin`. A pull request can change
`tahlil.exceptions` and the pinned version like any other file, so look at those lines in a review. With
`pull_request_target`, the checkout has the files of the target branch, so what the pull request changes is not checked.

| Status | Meaning |
|--:|---|
| 0 | No known vulnerability was found, or [all are accepted](#accepting-a-vulnerability). The report still says if tahlil could not tell about an advisory. |
| 1 | The result is not complete, for example because the Blood version is not known, or there is none, for example because GitHub did not answer at all. |
| 2 | The command line is wrong. |
| 3 | There is a known vulnerability that is not accepted, even if the result is not complete. |

A result that is not complete says so and why, with any status.

Every status except 0 stops a CI job. GitHub allows few requests without an account, and CI machines share them, so
give tahlil the token of the job if you run it without the action:

```yaml
- run: tahlil
  env:
    GITHUB_TOKEN: ${{ github.token }}
```

`GH_TOKEN` works as well. The token is sent only to `api.github.com`. tahlil asks each repository
once for its advisories, and again only if a tag or a commit has to be compared with one. GitHub sees
which repositories your packages come from, and the commits that it has to compare.

## How packages are compared

tahlil reads `package.lock`. It has to fit the manifest: if a package is missing there or pinned to something else, you
get an error, as with Blood itself.

A package that is pinned to a tag such as `v1.2.0` is compared by that version. Tags can move. So before tahlil says
that an advisory is not about such a package, it asks GitHub if the tag is still the commit in the lock. If the
package's own manifest names another version than the tag, tahlil compares that one as well. It cannot do so for
`0.1.0`, because Blood also writes this version for packages that name none.

Some packages have no tag in the lock, because they only came along with another package of the same repository. If both
have the same commit, tahlil uses the tag of the other package. If there are different tags, it cannot tell which one
counts. Here, too, it compares another version in the manifest, but not `0.1.0`.

A package that is pinned to a commit has no version. It only counts as fixed if the tag of the fixed version is part of
the history of that commit, and if neither its manifest nor a tag such as `http-v1.2.0` names an affected version.
Otherwise tahlil says that it cannot tell. It says the same if it cannot read the numbers in such a tag as one version,
as in `http-1.2`.

Blood's own packages, such as `http`, share a repository with Blood. Advisories about the "Blood toolchain" are about
the version that you build with, so they are not repeated for these packages.

If several packages share a repository, an advisory only counts for the one that it names. If it names something else,
tahlil shows it and says so.

## Accepting a vulnerability

Sometimes a vulnerability does not concern you, or there is no fix yet. Then write a file `tahlil.exceptions` beside your
`workspace.blood`, or beside `package.blood` if there is no workspace:

```
Exceptions {
  exceptions: [
    Exception {
      id: "GHSA-hx98-jqvw-jc2w"
      reason: "We never run blood check on code from others."
      until: "2027-03-31"
    }
  ]
}
```

All three fields are needed. `until` is the last day on which the exception counts, in UTC. The vulnerability stays in
the report, with your reason, but it no longer changes the status. The report also names exceptions that have ended and
those that fit nothing. If tahlil cannot read the file, or finds it beside another package of the project, you get an
error.

An exception is about the advisory, not about one package. If the same advisory later holds for another package too, it
is accepted there as well. The report always names all packages that it holds for.

## What your packages may do

```console
$ tahlil permissions
http 0.0.22
    Clock, Fs, Net, Process, Random, Scheduler
Nothing on their own: csv
```

The words are those of `caps` in Blood. `C code` stands for `allow_ffi`: such a package can do everything, whatever else
is listed, so it comes first. Every package can also use what your code hands to it, such as an open file. The packages
of your own project are not in the list, but tahlil names those that have no `caps`, because they may do everything.
tahlil shows what the lock file says. Whether your project approves it is checked by Blood when it builds.

With an older lock file, tahlil prints only what is new, as Markdown for a pull request:

```sh
git show origin/main:package.lock > /tmp/older.lock
tahlil permissions --since /tmp/older.lock
```

| Package | Version | New |
|---|---|---|
| `csrf` | `1.7.1` to `1.7.2` | `C code`, `Net` |

A package counts as new if it now comes from another repository or folder, or if it was only for tests before. This
command asks nobody, and what it finds does not change the status.

## Reports for programs

With `--json`, tahlil and `tahlil permissions` print one JSON document instead of text. The exit status stays the same.
`--help` and `--version` still print text. On an error, there is no document at all, only a message on stderr.

| Field | Meaning |
|---|---|
| `format` | `1`. It goes up if a field changes its meaning or goes away. New fields and new words can come at any time. Ignore a field that you do not know, but never treat an unknown word as a good result. |
| `command`, `tahlil`, `note` | `check` or `permissions`, the version of tahlil, and what the report does not mean. |
| `result` | The first of these that is true: `vulnerable`, `incomplete`, `cannot_tell`, `not_all_checked` (some packages are not on GitHub), `accepted`, `none_known`. |
| `failures` | Why the result is not complete. Empty if tahlil got all answers. Look here even if `result` is `vulnerable`, because such a result can be incomplete, too. |
| `blood` | The version, or `null` if it is not known, and its `source`: `project`, `option` or `installed`. For `installed`, `program` is the path of that Blood. |
| `packages` | Whether there is a `lock`, how many packages it has, and the names of those that are `not_on_github` and so were not checked. If the result is not complete, others can be unchecked, too: see `failures`. |
| `advisories` | Each with a `state`: `vulnerable`, `accepted` or `cannot_tell`. `fixed` lists the versions with the fix in the words of the advisory, or is `null` if it names none for these packages. `severity` can be `unknown`. `places` lists the packages, or Blood, that it holds for, each with `kind`, `name`, `test_only`, and `version` and `commit`, which can be `null`. The `doubt` of a place says why tahlil cannot tell, or is `null`. `exception` is the one that names it and has not ended, or `null`. |
| `exceptions` | Those that have `ended`, and those that are `unused`. If the result is not complete, `unused` is `null`, because tahlil does not know. |
| `left_out` | How many advisories are withdrawn, closed or not published yet. `null` if the result is not complete. |

| `doubt` | Meaning |
|---|---|
| `range` | The advisory does not say clearly which versions it is about. |
| `commit` | The package is not pinned to a version, and GitHub does not show that it has the fix. |
| `tag` | GitHub does not show that the version is the commit in `package.lock`. |
| `own_version` | The tags of the commit and the manifest of the package do not rule out an affected version. |
| `name` | The advisory names something else in the same repository. |
| `withdrawn` | GitHub calls the advisory published and withdrawn at the same time. |

To let only a result through in which nothing is open, look at the exit status and at `result`, and not at the number of
advisories:

```sh
tahlil --json > report.json &&
  jq -e '.result == "none_known" or .result == "accepted"' report.json ||
  exit 1
```

`tahlil permissions --json` lists each package with its `caps` and `allow_ffi`, and the packages of the project without
`caps` as `unlimited`. A version is always that of the Git tag, or `null`. `compared` says whether there was an older
lock. Without one, `since` is `null` in each package. With `--since`, the document still lists all packages, also those
without a change, and `since` holds `new_caps`, `new_allow_ffi`, `older_version`, `older_commit` and `change`. The
`change` is the first of these that is true: `added`, `other_source`, `out_of_tests` (it was only in tests before),
`other_version`, `other_commit` (with the same version or without any), `other_content` (no other version or commit can
be seen, but the hash is another one) or `none_seen` (no difference in version, commit or hash that can be compared).

## What a clean result means

It means that no published advisory names your versions. It does not mean that your project is safe. tahlil does not
look at:

- your code, and the code of your packages
- whether your project calls the vulnerable part of a package
- vulnerabilities that nobody has published as an advisory in the repository of Blood or of the package
- packages that are not on GitHub. The report names them
- the original of a package that was copied to another repository. Only the advisories of the copy are seen
- the Blood version that is really installed, if it is another one than the project pins
- whether the installed Blood is what it says. A build between two versions can give the number of either

If tahlil cannot get all advisories or cannot read them, you get an error or a result that is called not complete, and never
a clean one. If an advisory does not say in a readable way which versions it is about, tahlil shows it and says so.
Advisories that were withdrawn do not count, but a complete report mentions them. If GitHub calls an advisory published and
withdrawn at the same time, tahlil says that it cannot tell.

tahlil only reads manifests, lock files and `tahlil.exceptions`. It never builds or runs the project. It starts two
programs of your computer: `curl` to ask GitHub, and `blood --version` if neither the project nor you name a version. If
the way from `PATH` to one of them leads through the project or the Git repository around it, tahlil does not start it.
Both get a `PATH` without such folders, and an environment without your GitHub token. curl gets the token through a pipe.

## Why curl

Blood has its own TLS, but [its authors say](https://github.com/anomalyco/blood/blob/HEAD/pkg/http/README.md) that it is not audited yet and not for
production. If somebody could forge the answer of GitHub, a vulnerability would look like a clean result.

## How it is tested

`testdata/projects.json` lists real projects at fixed commits, and small examples with a package that has a known
vulnerability, each with the expected answer. This runs tahlil on all of them and fails if an answer differs:

```sh
go run ./cmd/verify -cache /tmp/projects testdata/projects.json
```

Advisories that were published after the answers were written down are only printed.

[CONTRIBUTING.md](CONTRIBUTING.md) has the other checks, and what a change needs.

## License

[MIT](LICENSE)

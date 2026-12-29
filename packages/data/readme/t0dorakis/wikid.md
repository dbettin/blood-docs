<div align="center">

<img src="https://raw.githubusercontent.com/t0dorakis/wikid/main/assets/witch.webp" width="480" alt="A green witch in a black pointed hat holds an open spellbook. The word WikiD is written across its pages in blood.">

<h1>WikiD</h1>

**The memory of your coding agents, as plain Markdown in your repository.**

Decisions, experiments and runbooks. Wickedly fast to search, strictly checked.<br>
Say it like "wicked". Written in [Blood](https://github.com/anomalyco/blood).

[![npm](https://img.shields.io/npm/v/@t0dorakis/wikid?style=flat-square&color=0f7b4d&labelColor=0c1410)](https://www.npmjs.com/package/@t0dorakis/wikid) [![ci](https://img.shields.io/github/actions/workflow/status/t0dorakis/wikid/release.yml?branch=main&style=flat-square&label=build&color=0f7b4d&labelColor=0c1410)](https://github.com/t0dorakis/wikid/actions) [![platforms](https://img.shields.io/badge/macOS%20%C2%B7%20Linux%20%C2%B7%20Windows-0f7b4d?style=flat-square)](#install-it-yourself) [![license](https://img.shields.io/badge/license-MIT-b3202a?style=flat-square&labelColor=0c1410)](LICENSE)

[Set up](#set-up) · [What agents do with it](#what-agents-do-with-it) · [Your rules](#your-rules) · [Commands](#commands) · [Speed](#speed) · [Develop](#develop)

</div>

Agents write the code now, but every session starts without a memory. The next agent doesn't know why you chose Postgres, which experiment already failed, or how somebody repaired the same outage last month.

WikiD keeps that knowledge next to the code. Your agent searches it before it works and adds to it afterwards. `lint` keeps every page in shape, so the wiki doesn't rot.

## Set up

Paste this to your coding agent:

```text
Set up WikiD in this repository. Run `npx @t0dorakis/wikid guide setup` and follow it.
```

The agent looks at your repository, asks which pages and rules you want, and writes the configuration. It adds the check to every commit and a short section to `AGENTS.md`, `CLAUDE.md` or wherever your agents get their instructions.

From then on, every session knows the wiki. `wikid guide` prints the details, so there is no skill to install and the text always matches your version.

## What agents do with it

| Page | It answers | An agent writes one when |
|---|---|---|
| **Decision** (ADR) | Why is it like this? | it chose between real alternatives |
| **Experiment** | Did we try this, and what happened? | it changes something to improve a number |
| **Runbook** | How do I repair this? | it repaired a failure that can come back |

You can add specs, plans, research or any other type. The guide has [examples to copy](skills/wikid/references/setup.md#more-page-types).

<div align="center">
<img src="https://raw.githubusercontent.com/t0dorakis/wikid/main/assets/demo.svg" width="780" alt="wikid find lists pages with their status, their date and one sentence that says what each one teaches">
</div>

**A search is a list of lessons.** Every page carries one sentence with its lesson, and `find` shows up to 30 of them. An agent reads the list, picks the one or two pages that matter, and skips the rest. `lint` checks that the sentence exists. The answers are YAML or JSON.

**Old knowledge doesn't mislead.** Every page has a status. When a new decision replaces an old one, `lint` demands that the old page says `superseded`. An experiment shows its latest result first, also when it runs for years.

**This repository uses it too.** [`wiki/`](wiki) holds the decisions, experiments and runbooks of WikiD, and every commit lints them.

## Your rules

`wikid init` writes our opinion into `wikid.config.json`. Change all of it. The program itself has no fixed page types, header fields or relations. A part that you leave out is off, and only the checks in `lint` have defaults.

```jsonc
{
  "$schema": "https://raw.githubusercontent.com/t0dorakis/wikid/main/schema.json",
  "version": 1,
  "wiki": { "root": "wiki", "index": "index.md" },
  "documents": ["README.md", "GLOSSARY.md"],       // files outside the wiki
  "fields": {                                       // the header of every page
    "title": { "type": "string", "required": true },
    "description": { "type": "string", "required": true, "maxLength": 200 },
    "team": { "type": "string", "values": ["web", "app"] }
  },
  "relations": ["supersedes", "related"],
  "pageTypes": {
    "runbook": {
      "folder": "runbooks",
      "alsoIn": ["services/*/runbooks"],            // pages that stay next to the code
      "fields": { "reviewed": { "type": "date", "required": true } }, // only for runbooks
      "requiredSections": ["Symptom", "Confirm", "Diagnosis", "Fix", "Verify"]
    }
  },
  "log": { "enabled": false },                     // an event log, on or off
  "lint": { "brokenWikilinks": "error", "unconnectedPages": "off" }
}
```

(The comments only explain this example. The real file is plain JSON.)

| Part | What you decide |
|---|---|
| `command` | How WikiD is called here, such as `pnpm exec wikid` |
| `wiki` | The folder, and whether there is an index and a schema page |
| `documents` | Which files outside the wiki count as knowledge |
| `fields` | Which header fields exist, their type, their allowed values, their default, their greatest length, and whether they are required |
| `relations` | Which typed links a page can declare |
| `pageTypes` | Which kinds of pages exist, with their folder, more folders next to the code, their own fields, required sections and a template |
| `log` | Whether there is an event log, and where |
| `artifacts` | Whether search covers working material and HTML pages |
| `find` | Which header field holds the sentence, and how many pages a search shows |
| `orient` | What an agent sees first |
| `lint` | Whether each check is `off`, a `warn` or an `error` |

[`schema.json`](schema.json) describes every option, and editors use it for completion.

## Commands

| Command | What it does |
|---|---|
| `wikid find "cache rules"` | Lists the best pages with one sentence about each |
| `wikid read wiki/runbooks/deploy-fails.md` | Reads part of one file |
| `wikid orient` | Shows key documents, new pages and recent artifacts |
| `wikid catalog --type decision` | Lists pages by type, status, source or relation |
| `wikid lint` | Checks pages, links, the event log and the index |
| `wikid new --type runbook --title "Deploy fails" --set description="..."` | Creates a page that passes `lint` |
| `wikid new --type runbook --in services/pay/runbooks --title "..."` | Creates it next to the code instead of in the wiki |
| `wikid log new --kind research --summary "Tested X"` | Records an event |
| `wikid log list` | Lists events, newest first |
| `wikid init` | Starts a wiki, or adds its missing files |
| `wikid guide` | Explains to an agent how to use the wiki |
| `wikid guide setup` | Explains to an agent how to set it up |

Add `--json` for JSON. Add `--help` to any command for its options.

Exit codes: 0 is success, 64 is bad input or a bad configuration, 73 means that the target exists, and 1 is a failed `lint` or any other error.

## How search works

`find` splits your query into words and ranks every page that holds at least one of them. Pages that hold more of your words tend to rank higher. A word of three or more letters also matches longer words that start with it, so `deploy` finds `deployment`. An exact title or file name always comes first.

Each result shows the `description` of the page. A page without one shows its first paragraph or its title. Add `--excerpts` to see the lines that match.

`find` also covers the folders in `artifacts`. A picture or another binary file is found through a text file with the same name, or through a manifest that names it.

WikiD doesn't stem words, correct typing errors or search by meaning.

## Install it yourself

```sh
npm install --save-dev @t0dorakis/wikid
npx @t0dorakis/wikid init
npx @t0dorakis/wikid new --type decision --title "Use Postgres for jobs" \
  --set description="Keep jobs in Postgres, because a second store for them went out of sync."
npx @t0dorakis/wikid find "postgres jobs"
```

npm fetches only the program for your system, about 1.2 MB. pnpm and Bun work too. The npm command starts through Node, which adds 10 to 100 ms to each call. A program that you build yourself starts directly.

| System | State |
|---|---|
| macOS with an Apple chip | Works, all tests pass |
| Linux on x86 and ARM | Works, all tests pass. The static program also runs on Alpine |
| Windows on x86 | Works, with the same answers as on macOS |
| macOS with an Intel chip | Doesn't build yet, because of [a Blood issue](https://github.com/anomalyco/blood/issues/179) |

<details>
<summary>Build it from source</summary>

You need Blood 0.0.23:

```sh
git clone https://github.com/t0dorakis/wikid
cd wikid
blood pkg fetch
blood build -o wikid
```

Then move `wikid` to a folder on your `PATH`. `npm/build.sh` builds the Windows program with the free MinGW-w64 libraries.

</details>

> [!NOTE]
> WikiD is young, and so is Blood. Expect changes before version 1.0.

## Speed

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/t0dorakis/wikid/main/assets/speed-dark.svg">
  <img src="https://raw.githubusercontent.com/t0dorakis/wikid/main/assets/speed-light.svg" width="780" alt="First search over 1,200 pages: WikiD 29 ms, ripgrep 33 ms, hyalo 823 ms, okq 1,349 ms, plasma-ai/wiki 2,972 ms, qmd 3,150 ms">
</picture>

The gap is smaller once the other tools have built their index. The table shows the median time of a whole command on 1,200 made-up pages (16 MB), on an Apple M4 with 10 cores, in December 2026.

| Tool | First search | Repeated search | After one edit |
|---|---:|---:|---:|
| **WikiD 0.1.0** | **29 ms** | **25 ms** | **54 ms** |
| hyalo 0.26.1 | 823 ms | 863 ms | 853 ms |
| hyalo 0.26.1, saved index | 883 ms | 170 ms | 858 ms |
| okq 0.12.0 | 1,349 ms | 327 ms | 1,541 ms |
| qmd 2.9.0, `search` | 3,150 ms | 132 ms | 567 ms |
| plasma-ai/wiki 1.11.0 | 2,972 ms | 165 ms | 390 ms |
| ripgrep 16.0.0, no ranking | 33 ms | 17 ms | 55 ms |

"First search" includes building an index, for the tools that need one. "After one edit" includes updating it. The first and third columns come from only two and three runs, and other programs were running, so read small differences as noise.

The tools don't do the same work. hyalo, okq and qmd stem words, and WikiD doesn't. okq ranks sections instead of pages. qmd can also search by meaning, which this table leaves out. ripgrep only lists matching lines. The table compares speed and says nothing about which results are better.

<details>
<summary>Repeat the test yourself</summary>

Use your own copies of the tools:

```sh
node bench/corpus.mjs /tmp/bench-wiki
WIKID=$PWD/wikid RG=$(which rg) node bench/compare.mjs /tmp/bench-wiki
```

</details>

## Develop

```sh
git config core.hooksPath .githooks # once: check every commit and push
tools/check.sh                      # types, lint rules and our own wiki
blood test
node tools/mutate.mjs find
```

The tests are bounded proofs. Each one checks a rule for every case of a finite space, for example all command sequences up to a fixed length. `tools/mutate.mjs` plants mistakes in a module, one at a time, and shows which ones the tests miss.

`tools/gen-unicode.mjs` writes `src/unicode_tables.blood`.

### Release

1. Every change on `main` updates a pull request with the next version and its changelog. The commit subjects decide the version: `fix:` raises the last number and `feat:` raises the middle one.
2. Choose "Approve workflows to run" in that pull request, and merge it when the checks pass. GitHub tests and builds every program, installs the packages on macOS, Linux and Windows, and hands them to npm.
3. Approve the packages under "Staged Packages" on npmjs.com. Users can install the version after that.

## Credits

- WikiD follows WikiC, a TypeScript tool by the same author. On the author's own wiki, both return the same search results.
- The ranking formula and its defaults follow [MiniSearch](https://github.com/lucaong/minisearch) by Luca Ongaro (MIT).
- [Blood](https://github.com/anomalyco/blood) by Kit Langton and its `yaml` and `md` packages do the parsing.
- GPT-6.3 Astra drew the witch.

## License

[MIT](LICENSE), Theodor Hillmann

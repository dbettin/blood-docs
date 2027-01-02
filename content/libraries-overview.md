---
title: Batteries included
description: Blood comes with a standard library. The Blood project also keeps about 90 packages that you add with blood pkg add.
---

<figure class="ov" aria-label="Three places code comes from">
<ol class="ov-steps three"><li><b>std</b><code>std.json.encode(x)</code><span>Comes with the compiler</span></li><li><b>First-party packages</b><code>blood pkg add csv</code><span>Kept in Blood's repository, at the version that matches your compiler</span></li><li><b>Community</b><code>blood pkg add github:…</code><span>Published by other people on GitHub</span></li></ol>
</figure>

## Standard library

You can use [`std`](std) in any program without adding it to your manifest. It has JSON, files, dates, hashing, gzip and tasks.

Blood has no imports. Write the full name where you use it, as in `std.text.join(parts, ", ")`.

## First-party packages

HTTP, SQL, native UI and regex are [first-party packages](batteries). The Blood project keeps them in the same repository as the compiler.

`blood pkg add http` fetches the version that matches yours. Nobody has audited the cryptography and TLS ones yet.

## Community

Other people publish their packages on GitHub. Look for one in [Vials](https://vials.blooddocs.dev/), the Blood package browser, where each has its source and a score, then add it with `blood pkg add github:owner/repo@v1.0.0`.

A package you add, first-party or not, can't open files or use the network until you [grant it](capabilities).

## Reference

[Reference](reference) lists every `std` module and first-party package. Each name opens its functions and types.

## Where to find things

| For | Use | From |
|---|---|---|
| Files, folders and other programs | [`std.sys.Fs`, `std.sys.Process`](files-processes) | std |
| Lists, maps and sets | [`Vec`, `Map`, `Set`](std#collections) | std |
| JSON | [`std.json`](std#json) | std |
| Dates, random numbers and hashes | [`std.time`, `std.rand`, `std.hash`](dates-random-hashing) | std |
| Log lines | [`std.Log`](logging) | std |
| Command-line options | [`cli`](command-line-apps) | std |
| An HTTP API | [`http`](http) | First-party |
| Counters and histograms for Prometheus | [`metrics`](logging#metrics) | First-party |
| Retries, rate limits and connection pools | [`schedule`, `ratelimit`, `pool`](retries) | First-party |
| A SQL database | [`sql`](sql) | First-party |
| A window | [`ui`](native-ui) | First-party |
| An app in the terminal | [`tui`](terminal-ui) | First-party |
| CSV, TOML, regex, Markdown, YAML, XML | [CSV, TOML, regex and Markdown](text-formats) | First-party |
| Images, compression and other formats | [First-party packages](batteries) | First-party |
| Anything else | [Search Vials](https://vials.blooddocs.dev/) | Both |

## Pages in this section

<div class="ov-cards">

| Page | Read it to |
|---|---|
| [What's in std](std) | Browse the standard library by topic |
| [First-party packages](batteries) | See every package the Blood project keeps |
| [Files and processes](files-processes) | Read, write, lock and run other programs |
| [JSON](json) | Read JSON whose shape you don't know in advance |
| [Logging](logging) | Log events, choose where they go, and count requests with `metrics` |
| [Dates, random numbers and hashing](dates-random-hashing) | Parse a date, pick a random number or hash some bytes |
| [Command-line apps](command-line-apps) | Turn a struct into options and help text |
| [Native UI](native-ui) | Draw on the desktop, on phones or in a browser |
| [Terminal UI](terminal-ui) | Draw a full-screen or inline app in a terminal |
| [HTTP APIs](http) | Describe an API and get its router and client |
| [SQL](sql) | Query SQLite or PostgreSQL into structs |
| [CSV, TOML, regex and Markdown](text-formats) | Read a CSV file, edit a TOML one or match a regular expression |
| [Retries, backoff and cron](retries) | Try a failed call again, run one on a schedule, or limit how often one runs |
| [gRPC and Protobuf](grpc) | Call a gRPC service or write one |

</div>

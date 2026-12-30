---
title: Libraries overview
description: The standard library comes with the compiler. For everything else, run blood pkg add.
---

The Blood project keeps about 90 packages of its own, including HTTP, SQL and native UI. Other people publish theirs on GitHub.

<figure class="ov" aria-label="Three places code comes from">
<ol class="ov-steps three"><li><b>std</b><code>std.json.encode(x)</code><span>Comes with the compiler</span></li><li><b>First-party packages</b><code>blood pkg add csv</code><span>Kept in Blood's repository, at the version that matches your compiler</span></li><li><b>Community</b><code>blood pkg add github:…</code><span>Published by other people on GitHub</span></li></ol>
</figure>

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
| A SQL database | [`sql`](sql) | First-party |
| A window, or an app in the terminal | [`ui`, `tui`](native-ui) | First-party |
| CSV, TOML, regex, Markdown, YAML, XML | [CSV, TOML, regex and Markdown](text-formats) | First-party |
| Images, compression and other formats | [First-party packages](batteries) | First-party |
| Anything else | [Search the packages](packages/) | Both |

Blood has no imports. Write the full name where you use it, as in `std.text.join(parts, ", ")` or `csv.parse_row`.

## Permissions

A package you add can't open files or use the network until you [grant it](capabilities).

## Pages in this section

<div class="ov-cards">

| Page | Read it to |
|---|---|
| [What's in std](std) | Browse the standard library by topic |
| [Files and processes](files-processes) | Read, write, lock and run other programs |
| [Logging](logging) | Log events and choose where they go |
| [Dates, random numbers and hashing](dates-random-hashing) | Parse a date, pick a random number or hash some bytes |
| [Command-line apps](command-line-apps) | Turn a struct into options and help text |
| [First-party packages](batteries) | See every package the Blood project keeps |
| [Native UI](native-ui) | Draw on the desktop, in a browser or in a terminal |
| [HTTP APIs](http) | Describe an API and get its router and client |
| [SQL](sql) | Query SQLite or PostgreSQL into structs |

</div>

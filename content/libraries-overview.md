---
title: Libraries overview
description: The standard library is always there, Blood's own packages are one command away, and other people's are on GitHub.
---

Check the standard library first, since it needs no setup. If it doesn't have what you want, one of Blood's own packages may, and after that comes the community.

<figure class="ov" aria-label="Three places code comes from">
<ol class="ov-steps three"><li><b>std</b><code>std.json.encode(x)</code><span>Comes with the compiler. Nothing to add</span></li><li><b>Blood's own packages</b><code>blood pkg add csv</code><span>Kept in Blood's repository, at the version that matches your compiler</span></li><li><b>Community</b><code>blood pkg add github:…</code><span>Published by other people. Read what it asks for first</span></li></ol>
</figure>

## Find what you need

| You need | Use | From |
|---|---|---|
| Files, folders and other programs | [`std.sys.Fs`, `std.sys.Process`](files-processes) | std |
| Lists, maps and sets | [`Vec`, `Map`, `Set`](std#collections) | std |
| JSON | [`std.json`](std#json) | std |
| Dates, random numbers and hashes | [`std.time`, `std.rand`, `std.hash`](dates-random-hashing) | std |
| Log lines | [`std.Log`](logging) | std |
| Command-line options | [`cli`](command-line-apps) | std |
| An HTTP API or a SQL database | [`http`, `sql`](http-sql) | Blood's own |
| A window, or an app in the terminal | [`ui`, `tui`](native-ui) | Blood's own |
| CSV, TOML, regex, images | [Included packages](batteries) | Blood's own |
| Anything else | [Search the packages](packages/) | Everywhere |

There are no imports. You write the full name where you use it, as in `std.text.join(parts, ", ")` or `csv.parse_row`.

## What a library may touch

A package you add can't open files or use the network until you [grant it](capabilities). Its code says what it needs, and the compiler holds it to that.

## Pages in this section

<div class="ov-cards">

| Page | Read it to |
|---|---|
| [What's in std](std) | Browse the standard library by topic |
| [Files and processes](files-processes) | Read, write, lock and run other programs |
| [Logging](logging) | Log events and choose where they go |
| [Dates, random numbers and hashing](dates-random-hashing) | Do the small everyday jobs |
| [Included packages](batteries) | See every package the Blood project keeps |
| [Command-line apps](command-line-apps) | Turn a struct into options and help text |
| [Native UI](native-ui) | Draw on the desktop, in a browser or in a terminal |
| [HTTP and SQL](http-sql) | Describe an API and query a database |

</div>

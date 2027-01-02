---
title: Introduction
description: Blood is a general-purpose programming language. It compiles to native code and WebAssembly, and it has no garbage collector.
---

Blood is meant to be the one language you write everything in, from a game and its multiplayer server to the website that sells it.

Blood's own repository already includes HTTP, SQL and a native UI toolkit. The plan is for it to include nearly everything a program needs. Then one toolchain upgrade moves the compiler and all of those libraries together.

Each function's signature lists the services it uses, such as the file system or the clock, so a test can swap in a fake. The compiler checks ownership, and you never write a lifetime. For a good overview with live examples, see [blood-lang.org](https://blood-lang.org).

<div class="ed-cards next-cards">
<a class="ed-card" href="getting-started.html"><b>Getting started</b><p>Install Blood and set up your editor.</p></a>
<a class="ed-card" href="https://tour.blooddocs.dev/"><b>Tour</b><p>26 short lessons, each a program you can run.</p></a>
<a class="ed-card" href="https://lab.blooddocs.dev/"><b>Lab</b><p>Write and run Blood in the browser, with nothing to install.</p></a>
<a class="ed-card" href="basics.html"><b>Language</b><p>Syntax, types, functions and control flow.</p></a>
</div>

Here is a function that reads a file, and a test that runs it without touching the disk:

```blood
fn page_size() -> u64 needs { std.sys.Fs } {
    let text = std.sys.Fs.read_text("page_size.txt") ?? ""
    std.num.parse_u64(text.trim()) ?? 25
}

test "read the page size from a file" {
    provide { std.sys.MemFs } {
        std.sys.write_text("page_size.txt", "50\n")?
        assert page_size() == 50
    }
}
```

`needs { std.sys.Fs }` says that `page_size` reads files. In the test, `provide { std.sys.MemFs }` gives it an in-memory file system. The compiler resolves each service call at compile time, so a program that uses the real file system pays nothing for the swap.

> [!WARNING]
> Blood is pre-alpha. Expect breaking changes until 1.0. The ownership checker has known gaps. Nobody has audited the cryptography or TLS code yet, so don't use either in production.

## Features

| Feature | What it does | Read |
|---|---|---|
| Typed effects | Signatures list the services a function uses (`needs`) and the errors it raises (`fails`). Tests replace services with `provide`. | [Effects](effects-overview) |
| Ownership without lifetimes | One writer or many readers, checked at compile time. The checker works out where each borrow came from, so you don't annotate it. | [Ownership](ownership) |
| No hidden costs | Blood has no garbage collector, hidden reference counting or copy-on-write. Strings up to 23 bytes don't allocate. | [Memory](memory) |
| Refinement types and contracts | `type Percent = u64 where self <= 100`, plus `requires` and `ensures` on functions. The compiler removes checks it can prove. | [Refinement types](refinement-contracts) |
| Checked arithmetic | `+ - *` trap on overflow in every build mode, unless you ask for wrapping. | [Basics](basics#numbers) |
| Structured concurrency | `race`, `all`, `fork` and `with_timeout` inside a `scope` that waits for its tasks. Tests can run tasks on deterministic fibers. | [Structured concurrency](structured-concurrency) |
| Built-in verification | Property tests that shrink failures, fuzzing, replay tokens and model checking. | [Property testing](property-testing) |
| Compile-time code generation | `@derive` writes JSON, CLI, HTTP, binary and C code from your types. You can write your own derivers. | [Derive](derive) |
| Incremental builds | `blood check` and `blood test` reuse earlier results per function. A one-line change in a 3.6-million-line codebase rechecks in about 0.2 s. | [The blood command](cli) |
| Package permissions | A package you fetch can't touch files, the network or C code until your manifest grants it. | [Capabilities](capabilities) |
| Many targets | macOS, Linux, Windows, iOS, Android and WebAssembly. Hello world is a few KB of WebAssembly. | [Cross-compiling](targets) |
| Batteries included | Native GUI, terminal UI, HTTP, SQL, SQLite written in Blood, and about 90 more packages. | [First-party packages](batteries) |

## Where to go next

<div class="ed-cards next-cards">
<a class="ed-card" href="first-project.html"><b>Your first project</b><p>Make a package with <code>blood new</code> and run its test.</p></a>
<a class="ed-card" href="with-agents.html"><b>Agents</b><p>Give your coding agent the Blood skill and these docs.</p></a>
<a class="ed-card" href="blood-vs-rust.html"><b>Compare</b><p>Read Blood beside Rust, Zig, Go or Effect-TS.</p></a>
<a class="ed-card" href="cli.html"><b>Compiler</b><p>Look up a <code>blood</code> command, a flag or an error code.</p></a>
<a class="ed-card" href="libraries-overview.html"><b>Batteries included</b><p>The standard library and about 90 packages the Blood project keeps.</p></a>
<a class="ed-card" href="missing-features.html"><b>Missing features</b><p>What Blood doesn't have yet, and what to use instead.</p></a>
<a class="ed-card off-site" href="https://github.com/hashgraph-online/awesome-blood"><b>awesome-blood</b><p>About 220 libraries, tools and apps by other people.</p><span class="ed-chip">Not tested here</span></a>
<a class="ed-card off-site" href="https://bloodbyexample.com"><b>Blood by Example</b><p>Short annotated programs, from Hello World to HTTP.</p><span class="ed-chip">Not tested here</span></a>
</div>

## Code on this site

The bar above each sample tells you how it was checked and where it runs.

<table class="code-key">
<tr><td><span class="badge ok">tested</span></td><td>Compiled, with its tests run, on Blood {{VERSION}}.</td></tr>
<tr><td><span class="badge refused">refused</span></td><td>Wrong on purpose. The badge names the error the compiler gives.</td></tr>
<tr><td><span class="run">run</span></td><td>Compiles the sample and runs its tests in your browser.</td></tr>
<tr><td><span class="local">run locally</span></td><td>Needs something the browser doesn't have, such as files or threads.</td></tr>
</table>

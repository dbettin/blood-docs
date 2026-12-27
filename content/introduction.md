---
title: Introduction
description: Blood is a systems language that compiles to native code and WebAssembly.
---

A Blood function's signature lists the outside services it uses, such as the file system or the clock, along with the errors it can raise. There's no garbage collector: the compiler checks ownership rules and frees memory from them, and you don't have to write lifetimes to make that work.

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

`needs { std.sys.Fs }` says `page_size` reads files. The test swaps in an in-memory file system with `provide { std.sys.MemFs }`, and because the compiler resolves that swap, it adds no run-time cost.

> [!WARNING]
> Blood is pre-alpha. Expect breaking changes until 1.0. The ownership checker has known gaps, and nobody has audited the cryptography or TLS, so don't use them in production.

## Features

| Feature | What it does | Read |
|---|---|---|
| Typed effects | Signatures list the services a function uses (`needs`) and the errors it raises (`fails`). Tests replace services with `provide`. | [Effects](effects) |
| Ownership without lifetimes | One writer or many readers, checked at compile time. The checker works out where each borrow came from, so you don't annotate it. | [Ownership](ownership) |
| No hidden costs | Blood has no garbage collector, hidden reference counting or copy-on-write. Strings up to 23 bytes don't allocate. | [Memory](memory) |
| Refinement types and contracts | `type Percent = u64 where self <= 100`, plus `requires` and `ensures` on functions. The compiler removes checks it can prove. | [Refinement types](refinement-contracts) |
| Checked arithmetic | `+ - *` trap on overflow in every build mode, unless you ask for wrapping. | [Basics](basics#numbers) |
| Structured concurrency | `race`, `all`, `fork` and `with_timeout` inside a `scope` that waits for its tasks. Deterministic fibers for tests. | [Structured concurrency](structured-concurrency) |
| Built-in verification | Property tests that shrink failures, fuzzing, replay tokens and model checking. | [Property testing](property-testing) |
| Compile-time code generation | `@derive` writes JSON, CLI, HTTP, binary and C code from your types. You can write your own derivers. | [Derive](derive) |
| Incremental builds | `blood check` and `blood test` reuse earlier results per function. A one-line change in a 3.6-million-line codebase rechecks in about 0.2 s. | [The blood command](cli) |
| Package permissions | A package you fetch can't touch files, the network or C code until your manifest grants it. | [Capabilities](capabilities) |
| Many targets | macOS, Linux, Windows, iOS, Android and WebAssembly. Hello world is a few KB of WebAssembly. | [Cross-compiling](targets) |
| Bundled libraries | Native GUI, terminal UI, HTTP, SQL, SQLite written in Blood, and about 90 more packages. | [Libraries](batteries) |

## Where to start

Read [Install](install), [Your first project](first-project) and the [Tour](tour), in that order, and then use the sidebar to look things up. If you already know another language, [Blood vs Rust](blood-vs-rust), [Zig](blood-vs-zig), [Go](blood-vs-go) or [Effect-TS](blood-vs-effect) is a quicker way in. [Compiler](cli) in the sidebar covers every command and [error](diagnostics), Libraries starts with the [standard library](std), and [Missing features](missing-features) lists what isn't built yet.

Code marked <span class="badge ok">tested</span> was compiled and its tests run with Blood {{VERSION}}. Code marked <span class="badge refused">refused</span> is wrong on purpose, and the badge names the error the compiler gives. Press **run** on a sample to compile it and run its tests in your browser. Samples marked **run locally** need something the browser doesn't have, such as files or threads.

> [!TIP]
> Using a coding agent? Paste this into it: `Set up Blood from https://github.com/anomalyco/blood and read its skill.`

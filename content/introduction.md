---
title: Introduction
description: Blood is a systems language that compiles to native code and WebAssembly, with no garbage collector, no lifetime annotations and services you can swap out in tests.
---

Blood is for programs where speed matters and so does knowing what the code can touch. A function's signature says which outside services it uses, such as the file system or the clock, and which errors it can raise. The compiler checks ownership at compile time, so there's no garbage collector, and you never write a lifetime.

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

`needs { std.sys.Fs }` says `page_size` reads files. The test runs it against an in-memory file system with `provide { std.sys.MemFs }`, without temp directories or mocks. The compiler wires the call at compile time, so swapping a service costs nothing at run time.

> [!WARNING]
> Blood is early pre-alpha. It will change a lot, with no backward compatibility before 1.0. The ownership checker has known gaps, and the cryptography and TLS are unaudited. Don't use them in production.

## What you get

| Feature | What it means for you | Read |
|---|---|---|
| Typed effects | Signatures list the services a function uses (`needs`) and the errors it raises (`fails`). Tests replace services with `provide`. | [Effects](effects) |
| Ownership without lifetimes | One writer or many readers, checked at compile time. The checker works out where each borrow came from. | [Ownership](ownership) |
| No hidden costs | No garbage collector, no hidden reference counts, no copy-on-write. Strings up to 23 bytes don't allocate. | [Memory](memory) |
| Refinement types and contracts | `type Percent = u64 where self <= 100`, plus `requires` and `ensures` on functions. The compiler removes checks it can prove. | [Refinement types](refinement-contracts) |
| Checked arithmetic | `+ - *` trap on overflow in every build mode, unless you ask for wrapping. | [Basics](basics#numbers) |
| Structured concurrency | `race`, `all`, `fork` and `with_timeout` inside a `scope` that waits for its tasks. Deterministic fibers for tests. | [Structured concurrency](structured-concurrency) |
| Built-in verification | Property tests that shrink failures, fuzzing, replay tokens and model checking. | [Property testing](property-testing) |
| Compile-time code generation | `@derive` writes JSON, CLI, HTTP, binary and C code from your types. You can write your own derivers. | [Derive](derive) |
| Incremental everything | `blood check` and `blood test` reuse earlier results per function. A one-line change in a 3.6-million-line codebase rechecks in about 0.2 s. | [The blood command](cli) |
| Package permissions | A package you fetch can't touch files, the network or C code until your manifest grants it. | [Capabilities](capabilities) |
| Many targets | macOS, Linux, Windows, iOS, Android and WebAssembly. WebAssembly output is small. | [Targets](targets) |
| Batteries included | Native GUI, terminal UI, HTTP, SQL, SQLite written in Blood, and about 90 more packages. | [Libraries](batteries) |

## How the docs are organized

Start with [Install](install), then [Your first project](first-project) and the [Tour](tour), which shows most of the language on one page. The Language, Effects, Memory and Concurrency sections explain each feature in depth. The Reference section covers the standard library, the checker's diagnostics, house style and what isn't built yet.

Every code block marked <span class="badge ok">tested</span> was compiled with Blood 0.0.19 when these docs were built, and its tests were run. Blocks marked <span class="badge refused">refused</span> are programs the checker rejects on purpose, with the diagnostic it gives.

> [!TIP]
> Coding agents can set Blood up on their own. Paste this into yours: `Set up Blood from https://github.com/anomalyco/blood and read its skill.`

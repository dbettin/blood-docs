---
title: Blood vs Rust
description: Blood keeps Rust's ownership and drops its lifetimes, but it's pre-alpha and has far fewer libraries.
---

If you know Rust, most of Blood will look familiar: it compiles to native code, has no garbage collector and checks ownership while compiling. A Blood signature also lists the files, clocks and sockets a function can touch. In practice the difference you'll feel most is age, since Rust has been stable since 2015 and Blood is pre-alpha.

The Rust examples were compiled with Rust 1.100.1 and the Blood examples with {{VERSION}}.

<div class="pane" data-tab="Overview">

## Side by side

<div class="cmp rust">

| | Blood | Rust |
|---|---|---|
| Stability | Any release can break your code | Stable, and old code keeps compiling |
| Memory safety | Ownership checks, with [known gaps](ownership#what-the-checker-refuses) | Ownership checks, used in production for years |
| Lifetimes | Never written | Often inferred, written when they can't be |
| Outside services | Listed in the signature with `needs` | Not in the signature |
| Errors | `fails { A, B }` | `Result<T, E>` |
| Integer overflow | Stops the program in every build | Panics in debug builds, wraps in release builds by default |
| Unsafe code | `std.Unsafe`, closed to packages you download | `unsafe` blocks, in any crate |
| Dependencies | Get no file, network or C access until you grant it | Run with your program's access |
| Concurrency | `race`, `all` and `scope` are in the language | Threads in std; `async` with a runtime you pick |
| Trait objects | Not yet | `dyn Trait` |
| Closures | Only passed to calls, not stored | Can be stored and returned |
| Packages | About 90 in the Blood repository, added with `blood pkg add` | crates.io |

</div>

## When to pick Rust

Pick Rust for anything you have to ship or maintain. Its releases are stable, its cryptography libraries have been audited, editors support it well, and there is a crate for most jobs. It runs on far more platforms, and it has trait objects, stored closures and operator overloading, none of which Blood has yet.

Blood is worth a try if you like the idea of side effects in the signature, or you're tired of waiting for `cargo check`, and you can live with your code breaking between releases. Read [Missing features](missing-features) before you start.

</div>

<div class="pane" data-tab="Memory">

## Lifetimes

The result here could borrow from either argument, so Rust wants a lifetime to tie them together. Blood reads the body and works it out.

<div class="vs">

```rust
fn longer<'a>(a: &'a str, b: &'a str) -> &'a str {
    if a.len() >= b.len() { a } else { b }
}
```

```blood
pub fn longer(a: str, b: str) -> view str {
    if a.len() >= b.len() { a } else { b }
}
```

</div>

What you lose is that the Blood signature no longer shows which argument the result borrows from. If that matters to callers, add `from { a, b }`.

## Borrowing through a call

`advance` only touches the score, so it should be fine to hold on to the name across the call. Rust goes by the signature, which borrows the whole struct, and refuses. Blood knows which fields `advance` changes and lets it through.

<div class="vs">

```rust title="rust · refused E0502"
struct Game { name: String, score: u64 }

impl Game {
    fn advance(&mut self) { self.score += 1 }
}

fn play(g: &mut Game) -> usize {
    let n = &g.name;
    g.advance();
    n.len()
}
```

```blood
pub struct Game { name: str, score: u64 }

pub fn Game.advance(mut g: Game) {
    g.score += 1
}

pub fn play(mut g: Game) -> u64 {
    let n = g.name
    g.advance()
    n.len()
}
```

</div>

In Rust you'd write `g.score += 1` in place, or pass only the score to a function. The stricter rule does buy you something, though: you can change the body of `advance` without ever breaking its callers, and in Blood you can't count on that.

Rust also refuses a function that returns a borrow from one branch and changes the source in the other. Rust's next borrow checker, Polonius, is meant to allow that and is [being tested on nightly](https://blog.rust-lang.org/2026/08/04/enabling-polonius-alpha-on-nighty). [The ownership rules](ownership-rules) has the Blood version.

## Cleanup

Rust closes a file for you when its owner goes out of scope, but if closing fails you don't hear about it. Blood makes files [linear values](linear-types): you close them yourself, usually with `defer`, and the program doesn't compile if you forget. Strings, lists and other ordinary values are freed automatically in both.

</div>

<div class="pane" data-tab="Effects and errors">

## Side effects

Both of these read a file, but you can only tell from the signature in Blood. That also lets the test swap in an empty file system.

<div class="vs">

```rust
use std::fs;

fn page_size() -> u64 {
    fs::read_to_string("size.txt")
        .ok()
        .and_then(|t| t.trim().parse().ok())
        .unwrap_or(25)
}
```

```blood
pub fn page_size() -> u64 needs { std.sys.Fs } {
    let text = std.sys.Fs.read_text("size.txt") ?? ""
    std.num.parse_u64(text.trim()) ?? 25
}

test "no file" {
    provide { std.sys.Fs.Empty } {
        assert page_size() == 25
    }
}
```

</div>

You can do the same in Rust by writing a trait for the file system and passing it in, but it's up to you where, and nothing flags the functions that go straight to `std::fs`. In Blood every function [works this way](effects).

## Errors

When a Rust function can fail in two ways, you write an enum that holds both errors, plus the `From` code that `?` relies on, or let a library such as `thiserror` write that part. In Blood you list both errors after `fails`, and `?` passes either one up.

<div class="vs">

```rust
struct Missing { path: String }
struct BadPort { text: String }

enum LoadError {
    Missing(Missing),
    BadPort(BadPort),
}

impl From<Missing> for LoadError {
    fn from(e: Missing) -> Self {
        LoadError::Missing(e)
    }
}

impl From<BadPort> for LoadError {
    fn from(e: BadPort) -> Self {
        LoadError::BadPort(e)
    }
}

fn read(path: &str) -> Result<String, Missing> {
    if path != "app.conf" {
        return Err(Missing { path: path.into() });
    }
    Ok("8080".into())
}

fn parse(text: &str) -> Result<u64, BadPort> {
    text.parse().map_err(|_| {
        BadPort { text: text.into() }
    })
}

fn load(path: &str) -> Result<u64, LoadError> {
    Ok(parse(&read(path)?)?)
}
```

```blood
pub struct Missing { path: str }
pub struct BadPort { text: str }

fn read(path: str) -> str fails { Missing } {
    if path != "app.conf" {
        fail Missing { path: path.clone() }
    }
    "8080"
}

fn parse(text: str) -> u64 fails { BadPort } {
    try { std.num.parse_u64(text)? } catch {
        _ => fail BadPort { text: text.clone() }
    }
}

fn load(p: str) -> u64 fails { Missing, BadPort } {
    parse(read(p)?)?
}

test "both errors reach the caller" {
    assert load("app.conf")? == 8080
    let path = try { "${load("x")?}" } catch {
        Missing { path } => path
        BadPort { text } => text
    }
    assert path == "x"
}
```

</div>

</div>

<div class="pane" data-tab="Speed">

## Speed

Blood's [benchmark repository](https://github.com/anomalyco/blood-benchmarks) compares finished tools, compile times, WebAssembly size and a few programs written in both languages. In one of those, which runs 10,000 workflows at once, Blood took 508 ms and 6 MiB, and Rust with Tokio took 557 to 691 ms and 31 MiB. The designs differ, though: the Blood program is a hand-written event loop, and the Rust one starts a task per workflow. The numbers are for a build just after Blood 0.0.17, on a shared cloud VM.

### Search

`bgrep` is written in Blood and ripgrep 14 in Rust. Six searches were timed. These three were faster in `bgrep`, and the other three were inconclusive:

<div class="cmp-time">

| Search | bgrep | ripgrep | bgrep is |
|---|---:|---:|---|
| 50 MB log, regex | 36.3 ms | 86.2 ms | 2.37× faster |
| Source code, words | 34.8 ms | 72.7 ms | 2.09× faster |
| Whole folder, count | 14.1 ms | 21.0 ms | 1.49× faster |

</div>

### Compile times

This is a generated workspace of 1.045 million lines, built with Blood and with Cargo:

<div class="cmp-time">

| Task | Blood | Cargo | Blood is |
|---|---:|---:|---|
| Edit a function mid-chain, check | 81 ms | 7,568 ms | 94× faster |
| Edit a leaf function, check | 78 ms | 541 ms | 7× faster |
| Dev build from scratch | 37.7 s | 48.2 s | 1.28× faster |
| Release build from scratch | 62.5 s | 41.8 s | **1.5× slower** |
| Edit mid-chain, dev build | 11.3 s | 7.4 s | **1.5× slower** |
| Edit a leaf, dev build | 9.5 s | 0.74 s | **13× slower** |

</div>

So checking after an edit is much faster in Blood, but if you need a new binary after that edit, Cargo gets there first. Take the exact figures as provisional. They come from two or three runs each on a shared machine, and the packages form one long chain, which is hard on Cargo.

### WebAssembly size

One module with six workloads is [25% to 27% smaller](webassembly#size-compared-with-rust) than the Rust version after gzip. Every other published number is on the [benchmarks](benchmarks) page, along with how it was measured.

</div>

<div class="pane" data-tab="Syntax">

## Rust to Blood

<div class="cmp-dict">

| Rust | Blood |
|---|---|
| `let mut x = 5u64;` | `let x: u64 = 5` |
| `f(&x)`, `f(&mut x)`, `f(x)` | `f(x)`, `f(mut x)`, `f(move x)` |
| `Some(x)`, `None` | `.Some(x)`, `.None` |
| `x as u64` | `x.to_u64()` |
| `format!("hi {name}")` | `"hi $name"` |
| `-> Result<T, E>` | `-> T fails { E }` |
| `x.unwrap_or(0)` | `x ?? 0` |
| `\|x\| x + 1` | `{ x => x + 1 }` |
| `impl T { fn m(&self) }` | `fn T.m(t: T)` |
| `#[derive(Debug, PartialEq)]` | `@derive(Show, Eq)` |
| `use std::fs;` | Nothing. Write the full path |
| `cargo check`, `cargo test`, `cargo add` | `blood check`, `blood test`, `blood pkg add` |

</div>

</div>

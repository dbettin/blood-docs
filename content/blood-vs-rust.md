---
title: Blood vs Rust
description: Where the two languages agree, where they differ, and when Rust is the better choice.
---

Blood and Rust both compile to native code without a garbage collector, and both check ownership while compiling. They differ most in what a signature tells you, how borrows are checked, and how old they are. Rust has been stable since 2015. Blood is pre-alpha.

The Rust examples were compiled with Rust 1.100.1 and the Blood examples with 0.0.21.

## Side by side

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

## Lifetimes

Rust needs a lifetime here, because the result could come from either argument. Blood works it out from the body.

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

The cost is that a Blood signature doesn't show which argument the result borrows from. You can add `from { a, b }` to say so.

## Borrowing through a call

`advance` changes only the score, so holding on to the name is safe. Rust checks the call by its signature, which borrows the whole struct, and refuses it. Blood knows which fields `advance` changes and accepts it.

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

In Rust you'd write `g.score += 1` in place, or pass only the score to a function. Rust's rule has a benefit too: changing the body of `advance` can never break its callers. In Blood it can.

Rust also refuses returning a borrow from one branch and changing the source in the other. Rust's next borrow checker, Polonius, is meant to allow that and is [being tested on nightly](https://blog.rust-lang.org/2026/08/04/enabling-polonius-alpha-on-nighty). [The ownership rules](ownership-rules) has the Blood version.

## Side effects

Both functions read a file. Only the Blood signature says so, and its test can swap in a file system that lives in memory.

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

In Rust you get the same result by writing a trait for the file system and passing it in. You choose where to do that, and nothing checks the functions that don't. See [Effects](effects).

## Errors

A function that can fail in two ways needs a combined error type in Rust. Libraries such as `thiserror` write the `From` code for you. In Blood you list both errors, and `?` passes either one up.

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

## Cleanup

Rust closes a file for you when its owner goes out of scope. If closing fails, you don't hear about it. In Blood, a file is a [linear value](linear-types). You close it yourself, usually with `defer`, and forgetting to is a compile error. Ordinary values such as strings and lists are freed automatically in both.

## Speed

There's no published benchmark of the same program written in both languages. The closest numbers from the Blood project compare finished tools, compile times and WebAssembly size.

**Search.** `bgrep`, written in Blood, against ripgrep 14, written in Rust:

| Search | bgrep | ripgrep | |
|---|---:|---:|---|
| 50 MB log, regex | 36.3 ms | 86.2 ms | 2.37× faster |
| Source code, words | 34.8 ms | 72.7 ms | 2.09× faster |
| Whole folder, count | 14.1 ms | 21.0 ms | 1.49× faster |
| Three other searches | | | Ties |

**Compile times** on a generated workspace of 1.045 million lines, against Cargo:

| Task | Blood | Cargo | |
|---|---:|---:|---|
| Edit a function mid-chain, check | 81 ms | 7,568 ms | 94× faster |
| Edit a leaf function, check | 78 ms | 541 ms | 7× faster |
| Dev build from scratch | 37.7 s | 48.2 s | 1.28× faster |
| Release build from scratch | 62.5 s | 41.8 s | **1.5× slower** |
| Edit mid-chain, dev build | 11.3 s | 7.4 s | **1.5× slower** |
| Edit a leaf, dev build | 9.5 s | 0.74 s | **13× slower** |

Checking after an edit is where Blood gains the most. Producing a binary after an edit is slower than Cargo. These runs are provisional: two or three each, on a shared machine, with a workspace shaped as one long chain of packages, which is hard on Cargo.

**WebAssembly.** One module with six workloads is 25% to 27% smaller than the Rust version after gzip. See [WebAssembly](webassembly#size-compared-with-rust).

The [benchmarks](benchmarks) page has every row and how it was measured.

## When to pick Rust

Pick Rust for anything you need to ship or maintain. It has stable releases, audited cryptography libraries, mature editor support, and a crate for most jobs. It also has features Blood lacks, including trait objects, stored closures and operator overloading, and it runs on far more platforms.

Try Blood if you want signatures that show side effects, tests that swap out the outside world, or fast rechecks, and you can live with code that breaks between releases. Read [Not here yet](not-yet) first.

## Rust to Blood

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

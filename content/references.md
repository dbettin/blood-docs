---
title: References compared with Rust
description: Blood has Rust's borrow rules but no reference types and no lifetimes. The compiler works out what each borrow points into by reading your code.
---

If you know Rust's borrow checker, you already know Blood's rules:

- A value can have many readers or one writer.
- A borrow can't outlive what it points into.

What's different is how you write it. Blood has no `&T` or `&mut T` type. A parameter borrows unless it's marked `mut` or `move`.

A local that points into another value is called a [view](ownership#views). The compiler works out what each view points into, which is the job a lifetime does in Rust. You never write a lifetime.

| Rust | Blood |
|---|---|
| `fn f(x: &T)`, called as `f(&x)` | `fn f(x: T)`, called as `f(x)` |
| `fn f(x: &mut T)`, called as `f(&mut x)` | `fn f(mut x: T)`, called as `f(mut x)` |
| `fn f(x: T)`, called as `f(x)` | `fn f(move x: T)`, called as `f(move x)` |
| `let r = &v[0];` | `let r = v[0]` |
| `&str`, `&[T]` | `view str`, `[T]` |
| `&mut v[a..b]` | `v.slice_mut(a, b)` |
| `-> &'a str` | `-> view str`, or `-> view str from { a }` |
| `struct Words<'a> { text: &'a str }` | `struct Words { text: view str }` |
| `Rc<T>`, `Arc<T>` | `std.sync.Shared<T>`, only for sharing between threads |
| `Cell<T>` | `std.cell.Cell<T>` |
| `RefCell<T>` | Nothing |

## Borrowing

A plain parameter is a shared borrow. A `mut` parameter is the exclusive one, and the call has to say `mut` too, so you can see at the call which arguments may change:

<div class="vs">

```rust
fn total(xs: &[u64]) -> u64 {
    xs.iter().sum()
}

fn add(xs: &mut Vec<u64>, x: u64) {
    xs.push(x)
}

fn main() {
    let mut xs = vec![1, 2];
    add(&mut xs, 3);
    assert!(total(&xs) == 6);
}
```

```blood
pub fn total(xs: Vec<u64>) -> u64 {
    let t: u64 = 0
    for x in xs { t += x }
    t
}

pub fn add(mut xs: Vec<u64>, x: u64) {
    xs.push(x)
}

test "borrow, then borrow to change" {
    let xs: Vec<u64> = [1, 2]
    add(mut xs, 3)
    assert total(xs) == 6
}
```

</div>

A local declared with `let` can always be changed. There's no `let mut`.

### Assigning doesn't always move

In Rust, `let b = a` moves a `Vec`, and reading `a` afterwards is error E0382. In Blood, if you only read `b`, it becomes a view of `a`, and both names stay usable:

<div class="vs">

```rust title="rust · refused E0382"
fn main() {
    let a = vec![1, 2];
    let b = a;
    assert!(b.len() == 2 && a.len() == 2);
}
```

```blood
test "b is a view of a" {
    let a: Vec<u64> = [1, 2]
    let b = a
    assert b.len() == 2 && a.len() == 2
}
```

</div>

If you change `b`, it has to own the list, so `let b = a` moves it and `a` is gone:

```blood refused=use_after_move
test "b takes the list" {
    let a: Vec<u64> = [1]
    let b = a
    b.push(2)
    assert a.len() == 1
}
```

Write `let b = a.clone()` when you want two lists.

### Mutable borrows you can keep

Rust lets you keep `&mut v[0]` in a variable and write through it with `*r`. Blood has no `*` and no way to keep a `mut` borrow of one value. You write to the element itself with `v[0] += 10`, or loop with `for x in mut v`.

The one writable borrow you can keep is a slice from `slice_mut`. It has the same type as a read-only slice, `[T]`, and the compiler remembers that it may write:

```blood
pub fn reset(mut s: [u64]) { s[0] = 0 }

test "writable slices" {
    let v: Vec<u64> = [1, 2, 3]
    v[0] += 10
    for x in mut v { x += 1 }
    let tail = v.slice_mut(1, 3)
    reset(mut tail)
    assert v[0] == 12 && v[1] == 0 && v[2] == 4
}
```

Assigning to a view doesn't write through it. It gives the local a new value and leaves the original alone, where Rust would need `*n = ...` to write:

```blood
test "assigning to a view replaces the local" {
    let names: Vec<str> = ["ada", "bob"]
    let n = names[0]
    n = "cy"
    assert names[0] == "ada" && n == "cy"
}
```

While a writable slice is in use, nothing else can read or write the list, even a part the slice doesn't cover. Rust has `split_at_mut` for two writable halves. Blood {{VERSION}} has nothing like it, and refuses the second slice:

```blood refused=live_view
test "two writable halves" {
    let v: Vec<u64> = [1, 2, 3, 4]
    let a = v.slice_mut(0, 2)
    let b = v.slice_mut(2, 4)
    a[0] = b[0]
    assert v[0] == 3
}
```

## When the compiler checks

All of it happens when you run `blood check`, `blood test` or `blood build`. Nothing about borrows is checked while the program runs, and there are no borrow flags as in `RefCell`.

A borrow ends at its last use, as with Rust's non-lexical lifetimes.

Rust checks each call against the signature of the function it calls. Blood reads the body instead. For each function it records what the result can point into and which parts of each `mut` argument the body changes. It checks every call against that record.

This is why Blood accepts a `mut` call that changes a field you aren't viewing ([Blood vs Rust](blood-vs-rust) has the example). It also means that changing a function's body can break its callers. Blood rechecks them in the same run, so you see the error at once, in the caller.

> [!WARNING]
> The checker is pre-alpha and still accepts some programs Rust refuses. One is `f(p, g(mut p))`, where `f` sees `p` after `g` changed it; Rust refuses the same call with E0502. [Known bugs](releases) has the example. The ownership page lists [other gaps](ownership#what-the-checker-refuses).

## Lifetimes

Blood has no lifetime annotations. Here the result can borrow from either argument, and the compiler finds that out from the body:

<div class="vs">

```rust
fn longer<'a>(a: &'a str, b: &'a str) -> &'a str {
    if a.len() >= b.len() { a } else { b }
}

fn main() {
    let (x, y) = ("short", "much longer");
    assert!(longer(x, y) == "much longer");
}
```

```blood
pub fn longer(a: str, b: str) -> view str {
    if a.len() >= b.len() { a } else { b }
}

test "the longer string" {
    let x = "short"
    let y = "much longer"
    assert longer(x, y) == "much longer"
}
```

</div>

The closest thing to a lifetime is `from`. It lists the parameters the result may borrow from, and the compiler holds the body to it. It does the job of Rust's `<'a, 'b>`, without naming anything:

<div class="vs">

```rust title="rust · refused"
fn first<'a, 'b>(a: &'a str, b: &'b str) -> &'a str {
    if a.len() > 0 { a } else { b }
}
```

```blood refused=view_escapes
pub fn first(a: str, b: str) -> view str from { a } {
    if a.len() > 0 { a } else { b }
}
```

</div>

You only have to write `from` on an operation of a [service](effects) or a trait. Its body lives in a layer or an `impl` that callers can't see, so the signature is all the compiler has. An operation without `from` returns something it owns, and a layer that returns a borrow of its argument is refused:

```blood refused=view_escapes
pub service Namer { fn first(name: str) -> str; }

pub layer Namer.Head: Namer {
    fn first(name: str) -> str { name[0..1] }
}
```

Write `from` on the operation, and the layer can return a view:

```blood
pub service Namer { fn first(name: str) -> view str from { name }; }

pub layer Namer.Head: Namer {
    fn first(name: str) -> view str { name[0..1] }
}

test "a service returns a view" {
    provide { Namer.Head } {
        assert Namer.first("ada") == "a"
    }
}
```

The layer itself must leave `from` out. It's held to what the service wrote.

## Returning references

To return a borrow of a parameter or one of its fields, make the return type `view T`. With `-> str`, Blood expects text the function owns, and returning a field of a read-only parameter would move it out:

```blood refused=moved_read_param
pub struct User { name: str }

pub fn User.label(u: User) -> str { u.name }
```

With `-> view str` the function compiles, and the caller can't change `u.name` while it still uses the result. Rust refuses the same change with E0506:

<div class="vs">

```rust title="rust · refused E0506"
struct User { name: String }

impl User {
    fn label(&self) -> &str { &self.name }
}

fn main() {
    let mut u = User { name: "ada".into() };
    let l = u.label();
    u.name = "bob".into();
    assert!(l == "ada");
}
```

```blood refused=live_view
pub struct User { name: str }

pub fn User.label(u: User) -> view str { u.name }

test "label borrows u" {
    let u = User { name: "ada" }
    let l = u.label()
    u.name = "bob"
    assert l == "ada"
}
```

</div>

A slice such as `s[0..1]` is a view even when the return type says `str`, so the caller's `s` stays locked. Add `.clone()` to hand back text the caller owns. As in Rust, a function can't return a view of its own local, and the compiler reports `view_escapes` ([rule 11](ownership-rules#11-returning-a-view)).

There's no way to return a writable borrow of one element, as Rust does with `fn get_mut(&mut self) -> &mut T`. A function can return a writable slice: `Map.values_view_mut(mut m)` returns the map's values as a `[V]` you can write to. For a single element, change it through its place (`rows[i].n += 1`) or pass a closure, as `Map.update_or_insert` does.

## References in structs

A struct field can hold a view. Its type is `view T`, and the struct gets no lifetime parameter.

Here `Words` walks a line, and each word it returns is a view of the line, not of `Words`. That lets the test hold two words at once while `next` changes `ws.pos`. Rust needs `'a` in three places to say the same:

<div class="vs">

```rust
struct Words<'a> { text: &'a str, pos: usize }

impl<'a> Words<'a> {
    fn new(text: &'a str) -> Self {
        Words { text, pos: 0 }
    }

    fn next(&mut self) -> &'a str {
        let rest = &self.text[self.pos..];
        let end = rest.find(' ')
            .unwrap_or(rest.len());
        let word = &rest[..end];
        self.pos += (end + 1).min(rest.len());
        word
    }
}

fn main() {
    let line = String::from("hello big world");
    let mut ws = Words::new(&line);
    let a = ws.next();
    let b = ws.next();
    assert!(a == "hello" && b == "big");
}
```

```blood
pub struct Words { text: view str, pos: u64 }

pub fn Words.new(text: str) -> Words {
    Words { text, pos: 0 }
}

pub fn Words.next(mut w: Words) -> view str {
    let start = w.pos
    let n = w.text.len()
    while w.pos < n && w.text[w.pos..w.pos + 1] != " " {
        w.pos += 1
    }
    let word = w.text[start..w.pos]
    if w.pos < n { w.pos += 1 }
    word
}

test "two words at once" {
    let line = "hello big world"
    let ws = Words.new(line)
    let a = ws.next()
    let b = ws.next()
    assert a == "hello" && b == "big"
}
```

</div>

While `ws` is in use, `line` is locked, even if you move `ws` to another variable or clone it:

```blood refused=live_view
pub struct Words { text: view str, pos: u64 }

pub fn Words.new(text: str) -> Words { Words { text, pos: 0 } }

test "change the line under ws" {
    let line = "hello big world"
    let ws = Words.new(line)
    line = "x"
    assert ws.text.len() == 15
}
```

The lock covers only the field that holds the view. If the code after `line = "x"` read only `ws.pos`, Blood would accept it.

As in Rust, a struct can't hold a view of its own field:

```blood refused=view_escapes
pub struct Doc { text: str, title: view str }

pub fn make() -> Doc {
    let text = "Title\nbody"
    Doc { text, title: text[0..5] }
}
```

Keep the position instead (`title_end: u64`) and slice when you need the title. A `Vec` of views is spelled `Vec<view str>` ([rule 14](ownership-rules#14-keeping-views-in-a-vec)).

## Ownership, moves, arenas and effects

As in Rust, you can't move a value while a view of it is still in use. Here `count` moves `v` while it still needs `w`:

```blood refused=live_view
pub fn keep(move v: Vec<str>) -> u64 { v.len() }

pub fn count(move v: Vec<str>) -> u64 {
    let w = v[0]
    let n = keep(move v)
    n + w.len()
}
```

A [linear value](linear-types), such as an open file, can be borrowed as often as you like. It still has to be used up exactly once, and you can't use it up while a view of it is in use.

An [arena](memory#arenas) is a service you `provide`, so its memory lasts until the end of the `provide` block. A slice made in an arena can't leave that block, and the compiler reports `region_escape_return` ([rule 12](ownership-rules#12-slices-made-in-an-arena)). In Rust you'd give the arena a lifetime and tie each allocation to it.

A task started with `fork` inside a `scope` can borrow your locals, as with Rust's `std::thread::scope`. The scope waits for its tasks, so the borrow ends with the scope:

```blood
pub fn sum(xs: [u64]) -> u64 {
    let t: u64 = 0
    for x in xs { t += x }
    t
}

test "a task borrows xs" {
    provide { std.tasks.Tasks.Deterministic } {
        let xs: Vec<u64> = [1, 2, 3]
        let total = scope {
            let a = fork { sum(xs.view_of()) }
            std.tasks.Task.join_ok(move a)
        }
        xs.push(4)
        assert total == 6
    }
}
```

Moving `xs.push(4)` inside the `scope`, before the `join_ok`, is refused with `live_view`. A task may only borrow values that are safe to read from two threads ([what a task may capture](structured-concurrency#what-a-task-may-capture)).

A closure that captures a local can only be passed straight to a call, so it can't outlive what it borrows ([rule 15](ownership-rules#15-storing-a-closure)).

## What Blood accepts that Rust refuses

| Code | Rust | Blood |
|---|---|---|
| `let b = a`, then read both | E0382 | A view, accepted |
| A `mut` call that changes a field you aren't viewing | E0502 | Accepted ([rule 5](ownership-rules#5-calling-a-function-while-you-have-a-view)) |
| Moving a field out of a `mut` parameter and putting one back | Needs `mem::replace` | Accepted ([rule 8](ownership-rules#8-swapping-out-a-field)) |
| Returning a view from one branch and changing the source in the other | Refused until Polonius | Accepted ([example](ownership-rules#where-a-view-can-go)) |

## What Rust allows that Blood doesn't

| Code | Rust | Blood {{VERSION}} |
|---|---|---|
| Keeping `&mut x` in a local | `let r = &mut x;` | Only for slices, with `slice_mut` |
| Returning a writable borrow of one value | `-> &mut T` | Return a writable slice, or take a closure |
| Two writable halves of one list | `split_at_mut` | Refused with `live_view` |
| Storing a closure that captures | `Box<dyn Fn>` | Refused, for now |
| Several owners in one thread | `Rc<T>` | Use one owner, or keys into a [`SlotMap`](memory#stable-keys-with-slotmap) |

---
title: Linear types
description: The compiler won't let you forget to close a file or wait for a task.
---

Some values come with a job that someone has to finish: an open file has to be closed, and a running task has to be waited for or cancelled. Make such a type linear and the compiler tracks every value of it, refusing code that drops one or finishes it twice. It's like a rental car, which you can drive around all day but can't leave at the side of the road or return twice.

## Declaring a linear type

Put `linear` in front of `struct`. Every path through the code must then hand the value over exactly once, either by moving it to a function that takes it with `move` or by taking it apart. Here `Ticket.close` is the function that uses it up:

```blood
pub linear struct Ticket { id: u64 }

pub fn Ticket.open(id: u64) -> Ticket { Ticket { id } }

pub fn Ticket.close(move t: Ticket) -> u64 {
    let Ticket { id } = move t
    id
}

test "a ticket is closed" {
    let t = Ticket.open(7)
    assert t.close() == 7
}
```

If you let one go without consuming it, the checker refuses the code:

```blood refused=linear_not_consumed
pub linear struct Ticket { id: u64 }

pub fn Ticket.open(id: u64) -> Ticket { Ticket { id } }

pub fn forget() {
    let t = Ticket.open(7)
}
```


## Where Blood uses them

| Type | Must end with |
|---|---|
| `std.os.Fd`, `std.os.DirFd` | Closing the file or folder |
| `std.tasks.Task<T, E>` | `join`, `join_ok` or `cancel` |
| `std.sync.Shared<T>` | `release` (or `release_mutex`, `release_with`) |
| `std.sync.Mutex<T>`, `std.sync.Channel<T>` | `into_inner`, `release`, `close_drain` |
| `std.sync.SingleFlight<K, V, E>` | `release` |
| `std.r#test.TempDir` | `close` or `keep` |
| `kv.KvDb` | Closing the database |

## Cleanup on every path

`defer` is the usual way to make sure a linear value gets consumed even when the code fails halfway:

```blood show
let fd: std.os.Fd = std.sys.Fs.open(path, std.sys.OpenHow.Truncate)?
defer std.sys.Fs.close_quiet(move fd)
std.sys.Fs.write_all(fd, line)?
```

`errdefer` consumes it only on failure, which suits a function that returns the value on success:

```blood show
let fd = std.sys.Fs.open(path, .Read)?
errdefer std.sys.Fs.close_quiet(move fd)
check_header(fd)?
fd
```

## Only the home package builds and takes apart

Construction and destructuring of a linear type are sealed to the package and namespace that declare it, even if every field is public. Other code goes through the functions you export, such as `Ticket.open` and `Ticket.close`, so nobody can forge a ticket or take one apart without closing it.

## Linear values in Option and Vec

```blood show
if move maybe_fd is .Some(fd) { close(move fd) }      // consumes the Option
let .Some(fd) = maybe_fd else { return }              // consumes an owned local

let fds = Vec.new_linear<std.os.Fd>()
fds.push_linear(move fd)
Vec.drain_with(move fds) { move fd => close(move fd) }
```

`if x is .Some(v)` on a named local only borrows, so write `if move x is .Some(v)` to consume it.

A [`std.SlotMap<T>`](memory#stable-keys-with-slotmap) can hold linear values too, and `SlotMap.into_values(move m)` ends it and returns them in a `Vec`.

## Generic code

A plain type parameter `<T>` on a function means `T` can be dropped, which rules out linear types. Write `<T: ?Discard>` to accept them, and the body must then consume every `T` it owns.

```blood
pub fn pass<T: ?Discard>(move x: T) -> T { x }

pub linear struct Token { n: u64 }

pub fn spend(move t: Token) -> u64 {
    let Token { n } = move t
    n
}

test "linear through generic code" {
    let t = pass(Token { n: 3 })
    assert spend(move t) == 3
}
```

## Swapping values

To take a value out of a place that must stay full, swap something in:

```blood
test "take and replace" {
    let name = "old"
    let was = std.mem.replace(mut name, "new")
    assert was == "old" && name == "new"

    let v: Vec<str> = ["a", "b"]
    let first = std.Vec.take(mut v, 0)?
    assert first == "a"
}
```

`std.mem.take(mut x)` leaves the type's default behind.

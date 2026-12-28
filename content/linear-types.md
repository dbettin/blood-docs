---
title: Linear types
description: The compiler refuses code that forgets to close a file or wait for a task.
---

Some values have to be dealt with before your code is done with them. An open file has to be closed. A running task has to be waited for or cancelled. Blood gives these values linear types, and a linear value is like a rental car: you have to return it, exactly once. The compiler tracks each one and refuses code that drops it unfinished or finishes it twice.

## Declaring a linear type

To declare one, put `linear` in front of `struct`. Every path through your code then has to use the value up exactly once. You use it up by passing it to a function that takes it with `move`, or by taking it apart with a pattern. `Ticket.close` here does both:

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

If a function lets a ticket go out of scope without using it up, the compiler refuses it with `linear_not_consumed`:

```blood refused=linear_not_consumed
pub linear struct Ticket { id: u64 }

pub fn Ticket.open(id: u64) -> Ticket { Ticket { id } }

pub fn forget() {
    let t = Ticket.open(7)
}
```


## Linear types in the libraries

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

Use `defer` to make sure a linear value is used up even if the code fails halfway:

```blood show
let fd: std.os.Fd = std.sys.Fs.open(path, std.sys.OpenHow.Truncate)?
defer std.sys.Fs.close_quiet(move fd)
std.sys.Fs.write_all(fd, line)?
```

`errdefer` runs only when the function fails. Use it when the function hands the value back to its caller on success:

```blood show
let fd = std.sys.Fs.open(path, .Read)?
errdefer std.sys.Fs.close_quiet(move fd)
check_header(fd)?
fd
```

## Who can create one

Only the package and namespace that declare a linear type can build one or take it apart, even if every field is public. Other code has to call the functions you export, such as `Ticket.open` and `Ticket.close`.

## Linear values in Option and Vec

```blood show
if move maybe_fd is .Some(fd) { close(move fd) }      // consumes the Option
let .Some(fd) = maybe_fd else { return }              // consumes an owned local

let fds = Vec.new_linear<std.os.Fd>()
fds.push_linear(move fd)
Vec.drain_with(move fds) { move fd => close(move fd) }
```

`if x is .Some(v)` on a named local only borrows, so write `if move x is .Some(v)` to consume it.

A [`std.SlotMap<T>`](memory#stable-keys-with-slotmap) can hold linear values too. To end it, call `SlotMap.into_values(move m)`, which returns the values in a `Vec`.

## Generic code

A plain type parameter `<T>` assumes a `T` can be dropped, so a linear type can't fill it. Write `<T: ?Discard>` to accept linear types as well. The function body then has to use up every `T` it owns.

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

`std.mem.take(mut x)` does the same and leaves the type's default value in its place.

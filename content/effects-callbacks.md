---
title: Callbacks and threads
description: A closure runs with its caller's services. Stored function values, trait methods and code on other threads get fewer of them.
---

A closure can call any service its caller holds, with no `needs` written anywhere on the closure. A stored `fn` value, a trait method and code on another thread get fewer services. Each has a rule the checker enforces.

| Code | Services it can use |
|---|---|
| A closure passed inline to a call | Everything its caller holds |
| A `fn(...)` value you store | None |
| A trait method | None |
| A task from `fork`, or a `par_map` callback | Only `shareable` services |

## Closures use their caller's services

`each_line` below has no `needs`. The closure passed to it adds notes anyway, because it runs under the test's `provide`:

```blood
#> @derive(Show)
#> pub struct NotFound { id: u64 }
#>
#> pub service Notes {
#>     fn add(text: str) -> u64;
#>     fn get(id: u64) -> str fails { NotFound };
#> }
#>
#> pub layer Notes.Memory: Notes {
#>     let items: Mutex<Vec<str>> = Mutex.new([])
#>     fn add(text: str) -> u64 { items.with { mut v => v.push(text.clone()); v.len() - 1 } }
#>     fn get(id: u64) -> str fails { NotFound } {
#>         items.with { mut v => v.get_cloned(id) } ?? fail NotFound { id }
#>     }
#> }
#>
pub fn each_line(text: str, f: str -> ()) {
    for line in text.split("\n") { f(line) }
}

test "a callback uses the caller's services" {
    provide { Notes.Memory } {
        each_line("buy milk\ncall Ada") { line => let _ = Notes.add(line) }
        assert Notes.get(1)? == "call Ada"
    }
}
```

A closure type such as `str -> ()` has no `needs` clause, so a library's higher-order functions never have to know which services your callbacks use. The closure is checked where you write it, against the services its caller holds.

Failures work differently. The function that takes the callback writes `fails E` on the closure type and on its own signature, as in [Callbacks that fail](function-types#callbacks-that-fail).

## Stored functions carry no services

A `fn(A) -> B` value can be kept in a variable or a struct and called later, after the `provide` that was around it has ended. So it can't carry services: storing a function that has `needs` as a `fn(...)` value is refused with `second_class_closure`. [Function types](function-types#function-pointers) has the example.

To choose behavior at run time when it uses services, put the choices in a service and pick a layer.

## Traits are pure

A trait method can't list `needs`. It's refused with `old_syntax`, and the message tells you to use a service and a layer instead. [Generics and traits](generics-traits#traits) shows the refused form.

Use a trait for behavior that depends only on the value, such as the area of a shape. Use a service when the implementation reads files, calls the network or keeps state.

## Services that cross threads

A task from `fork` and a callback that `par_map` or `par_for` runs can be on another thread. They can use only services marked `shareable`, because several threads may call the layer at once. Most `std.sys` services are `shareable`, and so is `std.Log`.

Mark your own service `shareable` to let tasks use it. Its layers then can't keep state in a `std.cell.Cell`, which isn't safe across threads:

```blood refused=layer_service_mismatch
pub shareable service Hits { fn bump() -> u64; }

pub layer Hits.Counter: Hits {
    let n: std.cell.Cell<u64> = std.cell.Cell.new(0)
    fn bump() -> u64 { n.replace(n.get() + 1) + 1 }
}

test "count hits" {
    provide { Hits.Counter } { assert Hits.bump() == 1 }
}
```

Keep the count in a `std.sync.Atomic` or a `Mutex` instead. [Layers a task can use](structured-concurrency#layers-a-task-can-use) has a working `shareable` counter, and it shows where the `provide` has to go so the layer outlives its tasks.

`std.tasks.Tasks`, the service that runs tasks, has no default layer. `main` provides `PoolTasks` for real threads, and a test provides `std.tasks.Tasks.Deterministic` for a seeded, repeatable order. [Tasks](structured-concurrency#running-tasks) shows both.

To call C from a worker thread, declare the C functions in a [`shareable extern service`](ffi#calling-c-from-worker-threads).

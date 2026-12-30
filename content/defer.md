---
title: defer and errdefer
description: defer runs cleanup code when its block ends, however it ends. errdefer runs only when the block fails.
---

`defer` runs a cleanup when the block exits, however it exits: falling off the end, `return`, `?`, `fail`, `break` or `continue`. If a block has more than one, they run in reverse order.

```blood
pub fn log_line(mut log: Vec<str>, s: str) { log.push(s.clone()) }

pub fn work(mut log: Vec<str>, fail_it: bool) -> u64 fails { NotFound } {
    log_line(mut log, "open")
    defer log_line(mut log, "close")
    errdefer log_line(mut log, "rollback")
    if fail_it { fail NotFound {} }
    7
}

test "defer and errdefer" {
    let log: Vec<str> = []
    assert (work(mut log, false) ?? 0) == 7
    assert log.len() == 2 && log[1] == "close"

    let log2: Vec<str> = []
    assert (work(mut log2, true) ?? 0) == 0
    assert log2[1] == "rollback" && log2[2] == "close"
}
```

`errdefer` runs only when the block fails, and the cleanup you give it can't fail. A trap stops the program on the spot, so neither `defer` nor `errdefer` runs after one. [Errors](errors#cleanup) has an example that closes a file with `defer`. For values the compiler makes you use up, see [Linear types](linear-types).

## defer in a loop

A loop body is a block, so a `defer` inside it runs at the end of every pass:

```blood
pub fn note(mut log: Vec<str>, s: str) { log.push(s.clone()) }

test "defer runs each pass" {
    let log: Vec<str> = []
    for i in 0..2 {
        defer note(mut log, "end")
        note(mut log, "body")
    }
    assert log == ["body", "end", "body", "end"]
}
```

For more than one statement, give `defer` a block: `defer { a(); b() }`. Code inside a `defer` can't leave it with `?` or `return`, and the compiler refuses that with `jump_out_of_defer`.

---
title: Wrapping layers
description: A wrapping layer sits on top of another layer of the same service and changes some of its operations, for the code inside one provide block.
---

A wrapper changes what a service does for the code inside one `provide` block and leaves the rest of the program alone. It works on services you didn't write, including the ones in `std`. This one puts a tag in front of every line printed with `eprintln`:

```blood title="main.blood"
layer Tag(name: str): std.sys.Stdio needs { std.sys.Stdio } {
    fn eprintln(s: str) { std.sys.Stdio.eprintln("[$name] $s") }
    ..
}

pub fn main() needs { std.sys.Stdio } {
    provide { Tag("api"), Tag("db") } {
        std.sys.Stdio.eprintln("connected")
    }
    std.sys.Stdio.eprintln("connected")
}
```

```text
$ blood run
[api] [db] connected
connected
```

`Tag` both provides `std.sys.Stdio` and lists it in `needs`. That makes it a wrapper: when its `eprintln` calls `std.sys.Stdio.eprintln`, the call goes to the layer underneath. The `..` passes every operation you didn't write straight through.

The two tags add up, because `Tag("db")` hands its line to `Tag("api")`. The second line has no tag, since the wrappers stop at the end of the `provide` block.

<figure class="ov ov-stack" aria-label="The call goes from main through Tag db, then Tag api, to the real standard error">
<ol><li class="top"><code>eprintln("connected")</code><span>The call in <code>main</code></span></li><li><code>Tag("db")</code><span>Listed last, so it runs first: <code>[db] connected</code></span></li><li><code>Tag("api")</code><span><code>[api] [db] connected</code></span></li><li class="base"><code>std.sys.SystemStdio</code><span>The base layer from <code>main</code>'s <code>needs</code> writes the line</span></li></ol>
</figure>

The `..` also passes on operations that have a default body in the service. If the base layer has its own version of one, calls reach that version, and the default doesn't apply.

## Wrapping your own service

The notes app can trim every note before it's saved without touching `Notes.Memory` or the code that calls `Notes.add`. `Notes.Trimmed` wraps whatever `Notes` layer sits under it:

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
pub layer Notes.Trimmed: Notes needs { Notes } {
    fn add(text: str) -> u64 { Notes.add(text.trim()) }
    ..
}

test "notes are trimmed before they're saved" {
    provide { Notes.Memory, Notes.Trimmed } {
        let id = Notes.add("  buy milk \n")
        assert Notes.get(id)? == "buy milk"
    }
}
```

`get` isn't written in `Notes.Trimmed`, so `..` passes it straight to `Notes.Memory`.

| You want to | Write |
|---|---|
| Change one or two operations of a layer that already works | A wrapper with `..` |
| Add the same behavior to every layer of a service, such as trimming or logging | A wrapper |
| Store the data somewhere else | A new layer |
| Replace the service in a test | A [fake](fake-layers) |

## Changing what a library does

A wrapper reaches every function called inside the block, even one in a package you can't edit. Suppose `save` below comes from someone else's library. `handle` tags its output with the current request, and `save` stays as it is:

```blood
layer Tag(name: str): std.sys.Stdio needs { std.sys.Stdio } {
    fn eprintln(s: str) { std.sys.Stdio.eprintln("[$name] $s") }
    ..
}

fn save(id: u64) needs { std.sys.Stdio } { std.sys.Stdio.eprintln("saved $id") }

fn handle(id: u64) needs { std.sys.Stdio } {
    provide { Tag("request $id") } { save(id) }
}

test "only the request is tagged" {
    provide { std.sys.Stdio.Capture } {
        handle(7)
        save(8)
        let printed = std.sys.Stdio.Capture.stderr_text()?
        assert printed == "[request 7] saved 7\nsaved 8\n"
    }
}
```

In JavaScript or Python you might replace the library's print function while the program runs, which changes it for all the code in the process. Here only the code inside the block is affected, which is why `save(8)` prints no tag.

A wrapper has two limits:

- It only sees calls that go through a service. If a library function has no `needs`, there's nothing to wrap.
- It only changes the operations you write. `Tag` leaves `std.sys.Stdio.write_err_bytes` alone, so text sent that way has no tag.

Blood's own packages come with wrappers for common jobs:

| Wrapper | What it does |
|---|---|
| [`log.With`](logging#sinks-and-filters) | Adds fields to every `std.Log` event. |
| [`http.Client.Bearer`](http#calling-other-apis) | Adds a token to every request. |
| [`sql.ReadOnly`](sql#batches-and-middleware) | Refuses `exec` calls instead of passing them on. |
| `std.sys.Env.Overlay(patch)` | Wraps `std.sys.Env` to set or hide a few variables and reads the rest from the layer underneath. It's in `std`. |

## Stacking order

The last wrapper in the list is closest to your code, so it runs first. Swapping two wrappers changes the result:

```blood
layer Tag(name: str): std.sys.Stdio needs { std.sys.Stdio } {
    fn eprintln(s: str) { std.sys.Stdio.eprintln("[$name] $s") }
    ..
}

layer Stamped: std.sys.Stdio needs { std.sys.Stdio, std.sys.Clock } {
    fn eprintln(s: str) { std.sys.Stdio.eprintln("${std.sys.Clock.now()} $s") }
    ..
}

test "the last wrapper runs first" {
    provide { std.sys.Clock.Fixed, std.sys.Stdio.Capture, Stamped, Tag("api") } {
        std.sys.Stdio.eprintln("saved")
        assert std.sys.Stdio.Capture.stderr_text()? == "0 [api] saved\n"
    }
    provide { std.sys.Clock.Fixed, std.sys.Stdio.Capture, Tag("api"), Stamped } {
        std.sys.Stdio.eprintln("saved")
        assert std.sys.Stdio.Capture.stderr_text()? == "[api] 0 saved\n"
    }
}
```

`Stamped` shows that a wrapper can need other services too, here the clock.

The base layer, `std.sys.Stdio.Capture` in this test, always goes at the bottom. It doesn't matter where you list it.

Up to 0.0.20, bare names like `Stamped` stacked in a fixed order that ignored the order you wrote. If you relied on that order, check your `provide` lists.

## When a wrapper is refused

| You wrote | Error | Fix |
|---|---|---|
| Some of the operations, with no `..` | `layer_service_mismatch`: `layer is missing required op` | Add `..` at the end of the layer |
| `..`, but the service isn't in the layer's `needs` | `layer_service_mismatch` | Add `needs { S }`, where `S` is the service you're wrapping |
| `..` in a layer that provides two services | `layer_service_mismatch` | Write one layer for each service |
| A wrapper with nothing underneath | `missing_provider` | Put a base layer in the same `provide`, or list the service in the function's `needs` |

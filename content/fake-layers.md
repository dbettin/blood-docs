---
title: Testing with fakes
description: A test replaces the disk, the clock or a service of yours by providing a different layer, with no mocking library.
---

A fake is a layer you write for tests. It keeps everything in memory and lets the test check what happened.

Code under test calls a service, and the test picks the layer behind it. Because the fake implements the same service as the real layer, the code under test doesn't change.

## Tests must provide

A test gets no default layers. Until it provides the service, it doesn't compile, so a test can't reach the real disk by accident:

```blood refused=service_wiring
pub fn page_size() -> u64 needs { std.sys.Fs } {
    let text = std.sys.Fs.read_text("page_size.txt") ?? ""
    std.num.parse_u64(text.trim()) ?? 25
}

test "forgot to provide" {
    assert page_size() == 25
}
```

## Test layers in std

`std` has a test layer for each system service. A test layer that keeps state, like `Clock.Test`, comes with operations for changing or reading that state. `Clock.now()` counts nanoseconds, so 5 ms shows up as `5_000_000`:

```blood
pub fn stamp() -> u64 needs { std.sys.Clock } { std.sys.Clock.now() }

pub fn shout(s: str) needs { std.sys.Stdio } fails { std.sys.IoError } {
    std.sys.Stdio.write_out("$s!\n")?
}

test "move the clock" {
    provide { std.sys.Clock.Test } {
        std.sys.Clock.Test.advance(std.time.millis(5))
        assert stamp() == 5_000_000
    }
}

test "capture stdout" {
    provide { std.sys.Stdio.Capture } {
        shout("hey")?
        assert std.text.from_utf8_lossy(std.sys.Stdio.Capture.stdout_bytes()) == "hey!\n"
    }
}
```

| To test code that | Provide |
|---|---|
| Stamps things with the time, where any fixed time will do | `std.sys.Clock.Fixed`, which always reads 0 |
| Waits, times out or compares two times | `std.sys.Clock.Test`, and move it with `advance` |
| Reads and writes files | `std.sys.MemFs` |
| Must cope with a missing or unreadable file | `std.sys.Fs.Empty` |
| Prints | `std.sys.Stdio.Capture` |
| Reads environment variables | `std.sys.Env.Fixed(map)` or `std.sys.Env.Empty` |

[System services](system-services) lists the test layers for every service, and [Testing](testing#test-layers) has the ones from packages such as `http` and `sql`.

`Env.Fixed` serves the variables in a map you pass it, and `Env.Empty` has none. `Env.Overlay` is a [wrapper](wrapping-layers): it changes a few variables and reads the rest from the layer underneath.

```blood
pub fn greeting() -> str needs { std.sys.Env } {
    let name = std.sys.Env.var("USER_NAME") ?? "stranger"
    let lang = std.sys.Env.var("LANG") ?? "none"
    "hello $name ($lang)"
}

test "fixed and overlaid environments" {
    let base = std.sys.EnvMap.from([("USER_NAME", "ada"), ("LANG", "en")])?
    provide { std.sys.Env.Fixed(move base) } {
        assert greeting() == "hello ada (en)"
    }
    let host = std.sys.EnvMap.from([("USER_NAME", "ada"), ("LANG", "en")])?
    let patch = std.sys.EnvPatch.new().set("USER_NAME", "lin")?.unset("LANG")
    provide { std.sys.Env.Fixed(move host), std.sys.Env.Overlay(move patch) } {
        assert greeting() == "hello lin (none)"
    }
    provide { std.sys.Env.Empty } {
        assert greeting() == "hello stranger (none)"
    }
}
```

## Writing a fake

The notes app mails reminders through a `Mailer` service. Its fake records each message instead of sending it. A test can't reach a layer's fields, so the fake also implements `Outbox`, a second service whose one operation returns what was recorded:

```blood
@derive(Show)
pub struct MailDown {}

pub service Mailer {
    fn send(to: str, body: str) fails { MailDown };
}

pub service Outbox {
    fn sent() -> Vec<str>;
}

pub layer Mailer.Fake: Mailer, Outbox {
    let log: Mutex<Vec<str>> = Mutex.new([])
    fn send(to: str, body: str) fails { MailDown } { log.with { mut v => v.push("$to: $body") } }
    fn sent() -> Vec<str> { log.with { mut v => v.clone() } }
}

pub fn remind(people: [str], note: str) -> u64 needs { Mailer } {
    let delivered: u64 = 0
    for p in people {
        Mailer.send(p, note) catch { MailDown {} => continue }
        delivered += 1
    }
    delivered
}

test "a reminder goes to everyone" {
    provide { Mailer.Fake } {
        assert remind(["ada", "lin"], "buy milk") == 2
        assert Outbox.sent() == ["ada: buy milk", "lin: buy milk"]
    }
}
```

`std.sys.Clock.Test.advance` works the same way: `Clock.Test` implements both `std.sys.Clock` and a control service. Because `Outbox` is a service, code outside the test can't call `Outbox.sent()` unless it lists `Outbox` in `needs`.

A fake implements the whole service, so it can't drift from it. When someone adds an operation to `Mailer`, every fake stops compiling until it has that operation too.

## A fake that fails

Error paths need a layer that fails on purpose. `Mailer.Down` fails every send:

```blood
#> @derive(Show)
#> pub struct MailDown {}
#>
#> pub service Mailer {
#>     fn send(to: str, body: str) fails { MailDown };
#> }
#>
#> pub fn remind(people: [str], note: str) -> u64 needs { Mailer } {
#>     let delivered: u64 = 0
#>     for p in people {
#>         Mailer.send(p, note) catch { MailDown {} => continue }
#>         delivered += 1
#>     }
#>     delivered
#> }
#>
pub layer Mailer.Down: Mailer {
    fn send(to: str, body: str) fails { MailDown } { fail MailDown {} }
}

test "a reminder survives a mail outage" {
    provide { Mailer.Down } {
        assert remind(["ada", "lin"], "buy milk") == 0
    }
}
```

`std` has the same kind of layer for its services: `std.sys.Fs.Empty` fails every read, and `std.sys.Stdio.BrokenPipe` and `.Full` fail writes the way a closed pipe and a full disk do. For a disk that loses power halfway through a save, use [simulation](simulation).

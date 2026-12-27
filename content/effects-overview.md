---
title: Effects and errors overview
description: The first line of a Blood function says what it can touch and how it can fail.
---

You can read a Blood function's first line and know whether it opens files, checks the clock or can fail. The compiler checks that line against the body and against everything the body calls, so it can't go out of date.

<figure class="ov ov-sig" aria-label="The signature of load, with its three parts labelled">
<code><b>pub fn</b> load(path: str) <span class="p1">-&gt; str</span> <span class="p2">needs { std.sys.Fs }</span> <span class="p3">fails { std.sys.IoError, std.Malformed }</span></code>
<ul><li class="p1"><b>Returns</b> text when it works</li><li class="p2"><b>Needs</b> files, from whoever calls it</li><li class="p3"><b>Fails</b> in one of these ways, and the caller has to deal with each</li></ul>
</figure>

## Effects: what a function touches

`needs` lists services, such as `std.sys.Fs` for files. The function doesn't know which file system it gets. `main` gives it the real one, and a test gives it one that lives in memory:

```blood
pub fn load(path: str) -> str needs { std.sys.Fs } fails { std.sys.IoError, std.Malformed } {
    std.sys.Fs.read_text(path)?.trim()
}

test "load trims the file" {
    provide { std.sys.MemFs } {
        std.sys.write_text("name.txt", "ada\n")?
        assert load("name.txt")? == "ada"
    }
}

test "a missing file is a failure, not a crash" {
    provide { std.sys.MemFs } {
        assert (load("nope.txt") ?? "nobody") == "nobody"
    }
}
```

The code that stands behind a service is called a layer. You can write your own services and layers, so a test can replace your database as easily as the disk.

## Errors: what can go wrong

A missing file is a **failure**. It's listed in `fails`, and the caller passes it up with `?`, picks a fallback with `??`, or handles it with `try` and `catch`. An index out of range is a bug, so it's a **trap**: the program stops and prints where.

## Capabilities: the same idea for packages

Because every file, socket and clock goes through a service, your manifest can say which ones a package gets. One you download gets none until you grant them.

## Pages in this section

<div class="ov-cards">

| Page | Read it to |
|---|---|
| [Errors](errors) | Declare failures, pass them up, recover from them and clean up |
| [Effects](effects) | Declare what a function needs and swap it in a test |
| [Layers in depth](layers) | Keep state in a layer, or wrap one layer in another |
| [Capabilities](capabilities) | Decide what a package you depend on may do |

</div>

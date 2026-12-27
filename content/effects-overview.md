---
title: Effects and errors overview
description: The first line of a Blood function says what it can touch and how it can fail.
---

The compiler checks this line against the body and every function the body calls. Add a file read to a function without declaring it, and the build fails.

<figure class="ov ov-sig" aria-label="The signature of load, with its three parts labelled">
<code><b>pub fn</b> load(path: str) <span class="p1">-&gt; str</span> <span class="p2">needs { std.sys.Fs }</span> <span class="p3">fails { std.sys.IoError, std.Malformed }</span></code>
<ul><li class="p1"><b>Returns</b> text</li><li class="p2"><b>Needs</b> a file system, which the caller provides</li><li class="p3"><b>Fails</b> with one of these errors, and the caller has to handle each or pass it on</li></ul>
</figure>

## Services and layers

`needs` lists services, such as `std.sys.Fs` for files. The caller picks the implementation, which is called a layer. `main` normally provides the real disk. These tests provide `std.sys.MemFs`, which keeps files in memory:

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

You can also declare your own, for a database say, and replace it in tests the same way.

## Failures and traps

A missing file is a **failure**. It's listed in `fails`, and the caller passes it up with `?`, gives a fallback with `??`, or handles it with `try` and `catch`. An index out of range is a bug in the program, which Blood calls a **trap**. The program stops and prints where it happened.

## Package permissions

Packages reach files, sockets and the clock through services too. A package you download can't use any of them until your manifest grants it.

## Pages in this section

<div class="ov-cards">

| Page | Read it to |
|---|---|
| [Errors](errors) | Declare a failure, handle one and clean up after it |
| [Effects](effects) | Declare what a function needs and replace it in a test |
| [Layers in depth](layers) | Keep state in a layer, or wrap one layer in another |
| [Capabilities](capabilities) | Decide what a package you depend on may do |

</div>

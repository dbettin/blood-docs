---
title: Effects and errors overview
description: The first line of a Blood function says what it can touch and how it can fail.
---

The compiler checks that line against the body and every function it calls. If you add a file read to a function without declaring it, the build fails.

<figure class="ov ov-sig" aria-label="The signature of load, with its three parts labelled">
<code><b>pub fn</b> load(path: str) <span class="p1">-&gt; str</span> <span class="p2">needs { std.sys.Fs }</span> <span class="p3">fails { std.sys.IoError, std.Malformed }</span></code>
<ul><li class="p1"><b>Returns</b> text</li><li class="p2"><b>Needs</b> a file system, which the caller provides</li><li class="p3"><b>Fails</b> with one of these errors, which the caller must handle or pass on</li></ul>
</figure>

## Services and layers

A service is a set of operations, such as `std.sys.Fs` for files, that a function lists in `needs`. Whoever calls the function picks the implementation, which Blood calls a layer.

Normally `main` provides the real disk. These tests provide `std.sys.MemFs`, which keeps files in memory:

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

You can declare a service of your own (for a database, say) and swap it out in tests the same way. A layer can also sit on top of another layer of the same service and change part of what it does, such as tagging every line a library prints. [Wrapping layers](layers#wrapping-layers) shows how.

## Failures and traps

A missing file is a **failure**. It's listed in `fails`. The caller can pass it up with `?`, supply a fallback with `??`, or handle it with `try` and `catch`.

An index out of range is different: it's a bug in your program, and Blood calls it a **trap**. The program stops and prints where it happened.

## Package permissions

Packages reach files and the network through services too. A package you download can't use them until your manifest grants it that permission, called a capability.

## Pages in this section

<div class="ov-cards">

| Page | Read it to |
|---|---|
| [Errors](errors) | Raise a failure, then pass it up with `?`, replace it with `??` or handle it with `catch` |
| [Effects](effects) | Declare what a function needs and replace it in a test |
| [Layers in depth](layers) | Write layers that keep state, clean up when their block ends, or wrap another layer |
| [Capabilities](capabilities) | Decide what a package you depend on may do |

</div>

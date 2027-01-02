---
title: Effects and errors overview
description: A Blood function's signature says what it can touch and how it can fail, and the compiler holds the body to it.
---

The compiler checks a function's signature against its body and against every function it calls. If you add a file read to a function without declaring it, the build fails.

<figure class="ov ov-sig" aria-label="The signature of load, with its three parts labelled">
<code><b>pub fn</b> load(path: str) <span class="p1">-&gt; str</span> <span class="p2">needs { std.sys.Fs }</span> <span class="p3">fails { std.sys.IoError, std.Malformed }</span></code>
<ul><li class="p1"><b>Returns</b> text</li><li class="p2"><b>Needs</b> a file system, which the caller provides</li><li class="p3"><b>Fails</b> with one of these errors, which the caller must handle or pass on</li></ul>
</figure>

## A first program

The pages in this section build up one small app, a notes keeper. Its first function puts the time in front of a note. Reading the clock is an effect, so `stamp` lists `std.sys.Clock` in `needs`:

```blood
pub fn stamp(text: str) -> str needs { std.sys.Clock } {
    "${std.sys.Clock.now()} $text"
}

test "a test picks the clock" {
    provide { std.sys.Clock.Fixed } {
        assert stamp("buy milk") == "0 buy milk"
    }
}
```

The test puts a clock that always reads 0 behind `stamp` with `provide`. Run it in the Lab, then delete `provide { std.sys.Clock.Fixed }` and its braces. The build fails with `service_wiring`, because nothing gives the test a clock.

In a program, `main` lists the clock in its own `needs` and gets the real one, so it prints a different number each run. `stamp` is the same code in both:

```blood show
pub fn main() needs { std.sys.Clock, std.sys.Stdio } {
    std.sys.Stdio.eprintln(stamp("buy milk"))
}
```

## Words this section uses

| Word | What you write | What the compiler does |
|---|---|---|
| Effect | A call that reaches outside the program, such as `std.sys.Clock.now()` | Requires the service in the function's `needs` |
| Service | `service Notes { fn add(text: str) -> u64; }`, a set of operations without bodies | Lets any function that lists it call its operations |
| Layer | `layer Notes.Memory: Notes { ... }`, one implementation of a service | Turns each call to the service into a direct call to the layer |
| `provide` | `provide { Notes.Memory } { ... }` | Picks the layer that the code inside the block gets |
| Failure | `fail NotFound { id }`, an error listed in `fails` | Makes every caller handle it or list it too |
| Trap | Nothing: an index out of range or an overflow | Stops the program and prints where it happened |
| Capability | `caps: [.Fs]` on a dependency in `package.blood` | Stops a package from using services you didn't grant it |

## Pages in this section

Read them in order the first time. Each one starts with a program you can run in the Lab.

<div class="ov-cards">

| Page | Read it to |
|---|---|
| [Services](effects) | List what a function needs, and declare a service of your own |
| [Providing layers](provide) | Pick layers for a block, group them, and see which `main` gets the real ones |
| [Writing layers](layers) | Give a layer state, parameters, setup and cleanup |
| [Wrapping layers](wrapping-layers) | Change part of a service, even one from a library you can't edit |
| [Testing with fakes](fake-layers) | Replace the disk, the clock and your own services in a test |
| [Callbacks and threads](effects-callbacks) | See which services a closure, a trait and a worker thread can use |
| [System services](system-services) | Look up every service in `std`, its real layer and its test layers |
| [Errors](errors) | Raise a failure, then pass it up with `?`, replace it with `??` or handle it with `catch` |
| [Traps](traps) | Tell a failure from a bug, and read what a trap prints |
| [Capabilities](capabilities) | Decide what a package you depend on may do |
| [Reference](effects-reference) | Look up a form, a checker error, or a feature Blood doesn't have |

</div>

---
title: Blood vs Zig
description: Zig trusts you to free memory correctly, and Blood's compiler checks that you did.
---

Blood and Zig are both young, neither has a garbage collector, and both avoid hidden allocations and hidden control flow. They differ most on memory: Zig catches some mistakes while the program runs, and Blood refuses to compile code that breaks its ownership rules.

The Zig examples were compiled with Zig 0.17.1 and the Blood examples with {{VERSION}}.

<div class="pane" data-tab="Overview">

## Side by side

<div class="cmp zig">

| | Blood | Zig |
|---|---|---|
| Stability | Pre-alpha. Any release can break your code | Before 1.0. Releases still change the language and std |
| Memory | Ownership, checked while compiling, with [known gaps](ownership#what-the-checker-refuses) | You allocate and free |
| Allocators | One built in, plus arenas | Passed as an argument |
| Outside services | Listed in the signature with `needs`, and checked | `std.Io` passed as an argument |
| Errors | Can carry data | Names only |
| Integer overflow | Stops the program in every build | Stops it in `debug` and `safe` builds, undefined in `fast` and `small` |
| Generated code | `@derive` functions that receive a type's shape | `comptime`, where types are values |
| C code | Declared in an `extern service` | Compiled by Zig itself, with a package that translates headers |
| Cross-compiling | Needs Clang, and an SDK for some targets | Works out of one download, C libraries included |
| Tests | `test` blocks, property tests with shrinking, model checking | `test` blocks and a built-in fuzzer |
| Dependencies | Get no file, network or C access until you grant it | Run with your program's access |

</div>

## When to pick Zig

Pick Zig if you want a say in every allocation, if you work closely with C code, or if you build for many platforms from one machine. It's also further along, with more users, more libraries, and large programs already built with it.

Blood makes more sense if you'd like the compiler to catch your memory mistakes, or want to know what each function and package can touch. Read [Missing features](missing-features) before you start.

</div>

<div class="pane" data-tab="Memory">

## Pointers into a list

Adding to a list can move its storage, which leaves any pointer you took earlier aimed at freed memory.

<div class="vs">

```zig title="zig · compiles, test fails"
const std = @import("std");

test "pointer into a list" {
    const gpa = std.testing.allocator;
    var v: std.ArrayList(u64) = .empty;
    defer v.deinit(gpa);

    try v.append(gpa, 1);
    const w = &v.items[0];
    try v.appendNTimes(gpa, 0, 1000);
    try std.testing.expectEqual(1, w.*);
}
```

```blood refused=live_view
test "view into a list" {
    let v: Vec<str> = ["a"]
    let w = v[0]
    v.push("b")
    assert w == "a"
}
```

</div>

Zig compiled this, and the test printed `expected 1, found 6148914691236517205`. The strange number is there because the test allocator overwrites freed memory to expose exactly this kind of bug. Blood refused to compile its version, which uses strings because `v[0]` on a list of numbers is a copy and can't go wrong this way.

## Freeing memory

In Zig you pair each allocation with a `defer`. If you forget one, the test allocator reports the leak when the test ends, as long as a test runs that code.

<div class="vs">

```zig title="zig · reports a leak"
const std = @import("std");

test "forgot deinit" {
    const gpa = std.testing.allocator;
    var v: std.ArrayList(u64) = .empty;
    try v.append(gpa, 1);
    try std.testing.expectEqual(1, v.items.len);
}
```

```blood
test "freed for you" {
    let v: Vec<u64> = []
    v.push(1)
    assert v.len() == 1
}
```

</div>

Blood frees the list when its owner goes away. Files and tasks are different, because somebody has to decide what happens to them, so they are [linear types](linear-types) and forgetting to close one is a compile error.

You get more control in Zig, where every function that allocates takes the allocator as an argument and you can pick a different one for each call. Blood has one general allocator, plus [arenas](memory#arenas) for scratch memory.

</div>

<div class="pane" data-tab="Effects and errors">

## Side effects

The two are close here. In Zig, code that reads files, opens sockets or sleeps is handed an `Io` value. In Blood it lists the services in `needs` and the caller provides them.

<div class="vs">

```zig
const std = @import("std");
const Io = std.Io;

fn pageSize(io: Io, dir: Io.Dir) u64 {
    var buf: [64]u8 = undefined;
    const text = dir.readFile(
        io, "size.txt", &buf,
    ) catch return 25;
    const t = std.mem.trim(u8, text, " \n");
    return std.fmt.parseInt(u64, t, 10) catch 25;
}

test "read the page size from a file" {
    const io = std.testing.io;
    var tmp = std.testing.tmpDir(.{});
    defer tmp.cleanup();
    try tmp.dir.writeFile(io, .{
        .sub_path = "size.txt",
        .data = "50\n",
    });
    try std.testing.expectEqual(
        50, pageSize(io, tmp.dir),
    );
}
```

```blood
pub fn page_size() -> u64 needs { std.sys.Fs } {
    let text = std.sys.Fs.read_text("size.txt") ?? ""
    std.num.parse_u64(text.trim()) ?? 25
}

test "read the page size from a file" {
    provide { std.sys.MemFs } {
        std.sys.write_text("size.txt", "50\n")?
        assert page_size() == 50
    }
}
```

</div>

`Io` is an ordinary argument, so a Zig function can get by without it: `std.debug.print` writes to stderr and never asks for one. Blood checks the list, which means a function without `needs` can't reach a file or the clock, and neither can anything it calls. The same lists are what [capabilities](capabilities) use to limit a package.

## Errors

Both put errors in the signature and have a short way to pass them up, `try` in Zig and `?` in Blood. A Zig error is only a name, though. In Blood it's a struct or an enum, so it can carry the path of the file or the text that was wrong.

<div class="vs">

```zig
const std = @import("std");

fn parse(text: []const u8) error{BadPort}!u64 {
    return std.fmt.parseInt(u64, text, 10) catch
        error.BadPort;
}

test "the name is all you get" {
    try std.testing.expectError(
        error.BadPort, parse("80x"),
    );
}
```

```blood
pub struct BadPort { text: str }

fn parse(text: str) -> u64 fails { BadPort } {
    try { std.num.parse_u64(text)? } catch {
        _ => fail BadPort { text: text.clone() }
    }
}

test "the error says what was wrong" {
    let bad = try { "${parse("80x")?}" } catch {
        BadPort { text } => text
    }
    assert bad == "80x"
}
```

</div>

If you write `!u64`, Zig infers the whole error set. In Blood you have to list the errors, except in tests.

</div>

<div class="pane" data-tab="Builds and speed">

## Code that runs while compiling

Both run ordinary functions at compile time, but Zig takes it further. Types are values there, so a function can take a type and return a new one, and that's how Zig does generics. Blood has separate syntax for generics, and code that writes other code goes through [`@derive`](derive). That's less flexible, but a generic function is checked once against its bounds, so a mistake shows up where the function is written.

## Overflow

Add 10 to a `u8` holding 250 and both programs stop, in a normal build. With `-O fast`, Zig drops the check and the result is undefined. Blood [keeps the check](basics#arithmetic-is-checked) in release builds unless you turn it off for a function with `@overflow(wrap)`.

## Speed

Nobody has published a benchmark of Blood against Zig, so there's no telling which is faster. Both use LLVM for optimized builds. The [benchmarks](benchmarks) page has Blood against C, C++ and Rust programs.

Both can recheck quickly after an edit. Blood does this by default, while in Zig 0.17 you turn it on with `zig build -fincremental --watch`, which works for most projects on x86-64 Linux.

</div>

<div class="pane" data-tab="Syntax">

## Zig to Blood

<div class="cmp-dict">

| Zig | Blood |
|---|---|
| `var x: u64 = 5;`, `const x: u64 = 5;` | `let x: u64 = 5` |
| `f(&x)` to change `x` | `f(mut x)` |
| `?T`, `null` | `Option<T>`, `.None` |
| `x orelse 0` | `x ?? 0` |
| `try f()` | `f()?` |
| `f() catch 0` | `f() ?? 0` |
| `error{A, B}!T` | `-> T fails { A, B }` |
| `[]const u8` | `str` for text, `[u8]` for bytes |
| `@intCast(x)` | `x.to_u32()`, which keeps the low bits |
| `for (xs) \|x\| {}` | `for x in xs {}` |
| `switch (x) {}` | `match x {}` |
| `defer`, `errdefer` | `defer`, `errdefer` |
| `zig build test`, `zig fetch --save` | `blood test`, `blood pkg add` |

</div>

</div>

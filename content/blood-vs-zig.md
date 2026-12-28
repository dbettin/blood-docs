---
title: Blood vs Zig
description: Blood frees memory for you and checks how you use it. In Zig, both are mostly up to you.
---

Blood and Zig are both young languages without a garbage collector. Both avoid hidden allocations and hidden control flow. Where they differ most is memory mistakes. Zig catches some of them while the program runs. Blood tracks which variable owns each value and refuses to compile code that breaks its ownership rules.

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

Pick Zig if you want a say in every allocation, if you work closely with C code, or if you build for many platforms from one machine. It's also further along: it has more users and libraries, and people have already built large programs with it.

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

The Zig version compiles. When you run its test, it prints `expected 1, found 6148914691236517205`. That number comes from the test allocator, which overwrites freed memory to expose this kind of bug. Blood refuses to compile its version with a `live_view` error. The Blood test uses strings because `v[0]` on a list of numbers is a copy and can't go wrong this way.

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

Blood frees the list when the variable that owns it goes out of scope. It doesn't do that for files and tasks, because you have to decide what happens to them. They are [linear types](linear-types): each one has to be used up exactly once, so forgetting to close one is a compile error.

Zig gives you more control. Every function that allocates takes the allocator as an argument, so you can pick a different one for each call. Blood has one general allocator, plus [arenas](memory#arenas) for scratch memory.

</div>

<div class="pane" data-tab="Effects and errors">

## Side effects

Here the two are close. In Zig, code that reads files or sleeps takes an `Io` value as an argument. A Blood function instead lists what it uses in `needs` (services such as `std.sys.Fs` for files), and its caller provides them.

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

`Io` is an ordinary argument, though. A Zig function can have side effects without it: `std.debug.print` writes to stderr and doesn't take one. Blood checks the list. A function without `needs` can't reach a file or the clock, even through another function. Blood also uses these lists to limit what a package you depend on may do; see [Capabilities](capabilities).

## Errors

Both put errors in the signature. Each has a short way to pass one up: `try` in Zig, `?` in Blood. A Zig error is only a name, though. In Blood it's a struct or an enum, so it can carry the path of the file or the text that was wrong.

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

Both run ordinary functions at compile time, but Zig takes it further. In Zig, types are values, and a generic is a function that takes a type and returns a new one. Blood has separate syntax for generics. Code that writes other code goes through [`@derive`](derive). That's less flexible, but in return Blood checks a generic function once against its bounds (the traits its type parameters must have), so you see a mistake where the function is written.

## Overflow

If you add 10 to a `u8` holding 250, both programs stop in a normal build. With `-O fast`, Zig drops the check and the result is undefined. Blood [keeps the check](basics#arithmetic-is-checked) in release builds unless you turn it off for a function with `@overflow(wrap)`.

## Speed

Nobody has published a benchmark of Blood against Zig. Both use LLVM for optimized builds. The [benchmarks](benchmarks) page has Blood against C, C++ and Rust programs.

Both can recheck quickly after an edit. Blood does this by default. In Zig 0.17 you turn it on with `zig build -fincremental --watch`, which works for most projects on x86-64 Linux.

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

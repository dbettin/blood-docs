---
title: Blood vs Zig
description: Where the two languages agree, where they differ, and when Zig is the better choice.
---

Blood and Zig are both young systems languages without a garbage collector, and both avoid hidden allocations and hidden control flow. The main difference is memory. Zig leaves it to you and checks some mistakes while the program runs. Blood checks ownership while compiling.

The Zig examples were compiled with Zig 0.17.1 and the Blood examples with 0.0.21.

## Side by side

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

## Pointers into a list

Adding to a list can move its storage. A pointer taken before that then points at freed memory.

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

Zig compiled this. The test printed `expected 1, found 6148914691236517205`, because the test allocator overwrites freed memory to expose this kind of bug. Blood refused to compile its version. The Blood list holds strings, since `v[0]` on a list of numbers is a copy and has no such problem.

## Freeing memory

In Zig you pair each allocation with a `defer`. If you forget one, the test allocator reports the leak when the test ends. That catches leaks only in code your tests run.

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

Blood frees the list when its owner goes away. For things that need a decision, such as files and tasks, it uses [linear types](linear-types), and forgetting to close one is a compile error.

Zig gives you more control in return. Every function that allocates takes the allocator, so you can see it and choose it per call. Blood has one general allocator, plus [arenas](memory#arenas) for scratch memory.

## Side effects

The two languages come close here. Zig passes an `Io` value to code that reads files, opens sockets or sleeps. Blood lists the services in `needs`, and the caller provides them.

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

Zig's `Io` is an ordinary argument, so a function can skip it. `std.debug.print` writes to stderr without one, for example. In Blood the compiler checks the list, so a function without `needs` can't reach a file or the clock, and neither can anything it calls. [Capabilities](capabilities) use the same lists to limit what a package may do.

## Errors

Both languages put errors in the signature and pass them up with a short keyword or symbol. A Zig error is only a name. A Blood error is a struct or enum, so it can say which file or which text was wrong.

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

Zig can infer the whole error set if you write `!u64`. Blood asks you to list the errors, except in tests.

## Code that runs while compiling

Both run ordinary functions at compile time. Zig goes further: types are values, so a function can take a type and return a new one, and that's how Zig does generics. Blood has separate syntax for generics, and code that builds other code goes through [`@derive`](derive). Zig's way is more flexible. Blood checks a generic function once against its bounds, so mistakes show up where the function is written.

## Overflow

Adding 10 to a `u8` holding 250 stops both programs in a normal build. Built with `-O fast`, Zig drops the check, and the result is undefined. Blood keeps the check in release builds, and you turn it off for one function with `@overflow(wrap)`. See [Basics](basics#arithmetic-is-checked).

## Speed

**No published benchmark compares Blood with Zig**, so this page doesn't claim either is faster. Both use LLVM for optimized builds. The [benchmarks](benchmarks) page compares Blood with C, C++ and Rust programs.

Both can recheck quickly after an edit. Blood does it by default. In Zig 0.17 you turn it on with `zig build -fincremental --watch`, and it works for most projects on x86-64 Linux.

## When to pick Zig

Pick Zig if you want to control every allocation, work closely with C code, or build for many platforms from one machine. Zig is also further along: it has more users, more libraries, and large programs built with it.

Try Blood if you want the compiler to catch memory mistakes, or to check what each function and package can touch. Read [Not here yet](not-yet) first.

## Zig to Blood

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

---
title: Debugging
description: A Blood program that traps prints the file, line and call stack, and a --symbols build lets gdb or VS Code stop on a line and show your variables.
---

Most Blood bugs announce themselves. When a program divides by zero, indexes past the end or breaks a contract, it stops with a [trap](diagnostics#runtime-traps-and-exit-codes), prints where, and exits with status 101:

```text
$ ./hello
blood trap: division_by_zero in hello:hello.average at main.blood:6
backtrace:
  #0 hello_hello.average (0x5641a9b9ea3a)
  #1 hello_hello.main (0x5641a9b9eb25)
  #2 main (0x5641a9bb7379)
```

The first line comes from the compiler, so it names the file and line even in a release build without symbols. The backtrace after it is only as good as the build. A `--dev` build lists every Blood function. A release build inlines small functions into their callers, so `average` disappears into `main`, and without `--symbols` it prints bare addresses.

For a value you want to see without stopping, `dbg(x)` prints it with its location in a `--dev` build. [Testing](testing#debugging-output) has the details, and `blood test --show-output` shows what passing tests printed.

## Stepping through a program

`--symbols` adds debug information: source lines, arguments, locals and struct fields. Build with `--dev` too, so functions keep their own frames:

```sh
blood build --dev --symbols -o hello
gdb ./hello
```

On Linux, gdb works with it directly. Breakpoints take a file and line or a function's full name:

```text
(gdb) break main.blood:11
(gdb) break hello.total
(gdb) run
Breakpoint 1, hello.total (orders=..., tax=8) at main.blood:11
(gdb) info locals
sum = 650
orders = {ptr = 0x5555555823e0, len = 2}
(gdb) print *orders.ptr@orders.len
$1 = {{id = 1, cents = 250}, {id = 2, cents = 400}}
(gdb) bt
#0  hello.total (orders=..., tax=8) at main.blood:11
#1  0x000055555555fb51 in hello.main () at main.blood:17
```

`next`, `step` and `finish` move through the code as they do for C. On a Mac, `blood build --symbols` also writes `hello.dSYM` when `dsymutil` works, and lldb reads it. `blood run --symbols` builds and runs in one step.

## What the debugger can show

Blood writes debug information that C debuggers understand only in part. With 0.0.24 and gdb 16:

| In your code | In the debugger |
|---|---|
| Numbers, `bool` | The value |
| Structs, arrays | Fields and items |
| Slices and `Vec` | `ptr` and `len`. Print the items with `print *v.ptr@v.len` |
| `str`, tuples, enums (including `Option` and `Result`) | Nothing useful yet |
| Some locals, such as ones the compiler kept in a register | Missing |

Plain lldb on Linux stops at breakpoints and prints the call stack, but shows no variables, because it doesn't recognize the language.

## Stopping where it traps

A trap ends the program before the debugger gets a look. Each kind of trap goes through its own runtime function, named `__blood_trap_` and the trap's code, so a breakpoint on all of them stops at the trap with the stack still there:

```text
(gdb) rbreak ^__blood_trap_
(gdb) run
Breakpoint 2, 0x000055555555b644 in __blood_trap_division_by_zero ()
(gdb) bt
#0  0x000055555555b644 in __blood_trap_division_by_zero ()
#1  0x000055555555ea3b in hello.average (xs=...) at main.blood:6
#2  0x000055555555eb26 in hello.main () at main.blood:11
(gdb) frame 1
```

These are names inside Blood's runtime, not a documented interface, so they may change between releases.

## In VS Code

Blood's own VS Code extension lets you set breakpoints in `.blood` files, and the CodeLLDB extension runs the program. The upstream [debugger setup](https://github.com/anomalyco/blood/blob/v{{VERSION}}/editors/textmate/README.md#debug-a-program) has the `tasks.json` that builds with `--dev --symbols` and the `launch.json` that starts it. Press F5, then F10 to go to the next line and F11 to step into a call. The project tested it with VS Code 1.151 and CodeLLDB 1.12.3 on Linux, and it shows the same kinds of values as the table above.

## Debugging a test

A failing test prints the same trap line and backtrace, plus a command to run it again. To see what happened just before the trap, `blood test --trace NAME` runs that one test in Blood's interpreter and prints its last 256 steps and the values on the stack when it stopped:

```text
$ blood test --trace 'average of nothing'
  ...
  35 TraceKind.Step hello:average
  stack:
  hello:average
    local0 = [0 items]
    local1 = 0
  hello:average of nothing
    arg2 = [0 items]
```

Locals show up by position, not by name. For a property test, add `--seed N` or pass the `bt1_` token it printed, as described in [property tests](property-testing#more-seeds-fuzzing-and-replay).

## Not yet

- Windows builds get no source lines from `--symbols`, so breakpoints by line don't work there.
- There's no Blood plugin for gdb or lldb that prints strings, enums or `Vec` items.
- The language server doesn't speak the Debug Adapter Protocol, so editors other than VS Code need their own gdb or lldb setup.

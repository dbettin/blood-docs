---
title: Debugging
description: When a Blood program traps, it prints the file, line and call stack. Build with --symbols and gdb or VS Code can stop on a line and show your variables.
---

When a program divides by zero or breaks a contract, it stops with a [trap](diagnostics#runtime-traps-and-exit-codes). It prints where that happened and exits with status 101:

```text
$ ./hello
blood trap: division_by_zero in hello:hello.average at main.blood:6
backtrace:
  #0 hello_hello.average (0x5641a9b9ea3a)
  #1 hello_hello.main (0x5641a9b9eb25)
  #2 main (0x5641a9bb7379)
```

The first line comes from the compiler, so it names the file and line even in a release build without symbols. The backtrace depends on how you built:

- With `--dev` it lists every Blood function.
- A release build inlines small functions like `average` into their callers.
- Without `--symbols` you get bare addresses.

To see a value without stopping the program, use [`dbg(x)`](testing#debugging-output). In a `--dev` build it prints the value along with its location. `blood test --show-output` shows what passing tests printed.

## Stepping through a program

`--symbols` adds debug information: source lines, arguments, locals and struct fields. Build with `--dev` too, so functions keep their own frames:

```sh
blood build --dev --symbols -o hello
gdb ./hello
```

On Linux, gdb reads the debug information directly. You can break on a file and line or on a function's full name:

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

`next`, `step` and `finish` work as they do for C. On a Mac, `blood build --symbols` also writes `hello.dSYM` for lldb to read, as long as `dsymutil` works. `blood run --symbols` builds and runs in one step.

## What the debugger can show

Blood writes debug information that C debuggers understand only in part. With Blood 0.0.24 and gdb 16, you get this:

| In your code | In the debugger |
|---|---|
| Numbers, `bool` | The value |
| Structs, arrays | Fields and items |
| Slices and `Vec` | `ptr` and `len`. Print the items with `print *v.ptr@v.len` |
| `str`, tuples, enums (including `Option` and `Result`) | Nothing useful yet |
| Some locals, such as ones the compiler kept in a register | Missing |

Plain lldb on Linux stops at breakpoints and prints the call stack. It shows no variables, because it doesn't recognize the language.

## Breaking on a trap

A trap ends the program before you can inspect it. To stop there with the stack intact, set a breakpoint on the runtime functions that handle traps. Each kind of trap has its own, named `__blood_trap_` followed by the trap's code:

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

The names are undocumented internals of Blood's runtime and may change between releases.

## In VS Code

Blood's own VS Code extension lets you set breakpoints in `.blood` files. The program itself runs under the CodeLLDB extension.

The upstream [debugger setup](https://github.com/anomalyco/blood/blob/v{{VERSION}}/editors/textmate/README.md#debug-a-program) has the `tasks.json` that builds with `--dev --symbols` and the `launch.json` that starts it.

| Key | What it does |
|---|---|
| F5 | Starts the program under the debugger. |
| F10 | Goes to the next line. |
| F11 | Steps into a call. |

The Blood project tested this with VS Code 1.151 and CodeLLDB 1.12.3 on Linux. It shows the same kinds of values that gdb does.

## Debugging a test

A failing test prints the same trap line and backtrace, plus a command to run it again. To see what happened just before the trap, run `blood test --trace NAME`. It runs that one test in Blood's interpreter, then prints the last 256 steps and the values on the stack when the test stopped:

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

Locals are numbered by position and their names aren't shown. For a property test, add `--seed N` or pass the `bt1_` token it printed, as described in [property tests](property-testing#more-seeds-fuzzing-and-replay).

## Limits

- Windows builds get no source lines from `--symbols`, so breakpoints by line don't work there.
- There's no Blood plugin for gdb or lldb that prints strings, enums or `Vec` items.
- The language server doesn't implement the Debug Adapter Protocol, so editors other than VS Code need their own gdb or lldb setup.

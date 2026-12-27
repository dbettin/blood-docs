---
title: Compiler overview
description: One program, blood, checks, tests and builds your code, and after an edit it redoes only what the edit affects.
---

The `blood` command is the compiler, the test runner, the package manager and the language server. It remembers its work one function at a time, which is why the second run is so much faster than the first.

<figure class="ov" aria-label="After an edit to price, one function is checked again and three are reused">
<ol class="ov-graph"><li class="hot"><code>price</code><span>you edited this, so it's checked again</span></li><li><code>subtotal</code><span>reused</span></li><li><code>price_tag</code><span>reused</span></li><li><code>receipt</code><span>reused</span></li></ol>
<figcaption>The other three depend on <code>price</code>, but its signature is the same, so their checks still hold. Tests that reach <code>price</code> run again.</figcaption>
</figure>

## The everyday loop

```sh
blood check             # is the code correct?
blood test              # run the tests the edit could affect
blood build app.main    # make a program
```

On a generated project of about a million lines, `blood check` took 20 seconds the first time and 65 ms after a one-line edit. [Incremental compilation](incremental) has the measurements and shows how to repeat them.

## When it says no

An error has a short code, such as `use_after_move`, the line, and often a hint with the fix. Search for the code on [Compiler errors](diagnostics). To see what the compiler wants in a gap, write a [typed hole](diagnostics#typed-holes) and it answers with the type.

## When it runs and goes wrong

A program that traps prints the file, the line and the call stack. Build it with `--symbols` and you can step through it in gdb or VS Code.

## Pages in this section

<div class="ov-cards">

| Page | Read it to |
|---|---|
| [blood commands](cli) | Look up a command or a flag |
| [Incremental compilation](incremental) | Learn why a check after an edit is so fast |
| [Compiler errors](diagnostics) | Look up an error code and its fix |
| [Debugging](debugging) | Step through a program and read a stack trace |
| [Content addressing](content-addressing) | See how Blood names code by its hash |

</div>

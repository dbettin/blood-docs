---
title: Compiler overview
description: The blood command checks, tests and builds your code. After an edit, it redoes only the work the edit affects.
---

`blood` is also the package manager and the language server. It saves its results for each function. On the next run it reuses every result your edit didn't invalidate, which is why the second run is much faster than the first.

<figure class="ov" aria-label="After an edit to price, one function is checked again and three are reused">
<ol class="ov-graph"><li class="hot"><code>price</code><span>edited, checked again</span></li><li><code>subtotal</code><span>reused</span></li><li><code>price_tag</code><span>reused</span></li><li><code>receipt</code><span>reused</span></li></ol>
<figcaption>The other three depend on <code>price</code>, but its signature is the same, so their checks still hold. Tests that reach <code>price</code> run again.</figcaption>
</figure>

## Check, test and build

```sh
blood check             # is the code correct?
blood test              # run the tests the edit could affect
blood build app.main    # make a program
```

On a generated project of about a million lines, `blood check` took 20 seconds the first time and 65 ms after a one-line edit. [Incremental compilation](incremental) has the measurements and the commands to repeat them.

## Errors

Each error has a code such as `use_after_move` and the line it happened on. Many also come with a hint that shows the fix. [Compiler errors](diagnostics) explains the codes.

If you don't know what type belongs somewhere, write a [typed hole](diagnostics#typed-holes) there. The compiler prints the type for you.

## Crashes

A program that traps prints the file, the line and the call stack. To step through it in gdb or VS Code, build it with `--symbols`.

## Pages in this section

<div class="ov-cards">

| Page | Read it to |
|---|---|
| [blood commands](cli) | Look up a command or a flag |
| [Incremental compilation](incremental) | See how a check after an edit stays fast |
| [LLVM and Clang](llvm) | See what LLVM does in a build and what you need installed |
| [Compiler errors](diagnostics) | Look up an error code and its fix |
| [Debugging](debugging) | Step through a program and read a stack trace |
| [Content addressing](content-addressing) | See how Blood names code by its hash |

</div>

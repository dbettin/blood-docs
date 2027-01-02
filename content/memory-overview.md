---
title: Memory overview
description: Blood has no garbage collector. Every value has an owner, and when the owner goes away, Blood frees the value. You never call free yourself.
---

A value has one owner at a time. The first is the function that made it.

The compiler keeps track of the owner and adds the code that frees the value. Code that would use the value after that doesn't compile.

<figure class="ov" aria-label="The life of a list: made, borrowed, changed, moved and freed">
<ol class="ov-steps"><li><b>Make</b><code>let xs = [1, 2]</code><span>This function owns the list</span></li><li><b>Borrow</b><code>total(xs)</code><span>The call may read it</span></li><li><b>Borrow to change</b><code>add(mut xs, 3)</code><span>Only this call can use it until it returns</span></li><li><b>Move</b><code>keep(move xs)</code><span>The call owns it now</span></li><li class="end"><b>Freed</b><span>Where its last owner ends</span></li></ol>
</figure>

## Borrowing and moving

Unless you say otherwise, a function only reads its arguments (it borrows them). Mark a parameter `mut` to let the function change it, or `move` to hand it over for good. You write the keyword twice, in the signature and at the call:

```blood
pub fn total(xs: Vec<u64>) -> u64 {
    let t: u64 = 0
    for x in xs { t += x }
    t
}

pub fn add(mut xs: Vec<u64>, x: u64) { xs.push(x) }

pub fn keep(move xs: Vec<u64>) -> u64 { xs.len() }

test "lend, change, give away" {
    let xs: Vec<u64> = [1, 2]
    add(mut xs, 3)
    assert total(xs) == 6
    assert keep(move xs) == 3
}
```

These are Rust's borrows and moves, without lifetimes to write. After `keep(move xs)` the test can't touch `xs` again, because `keep` owns it; Go or Python would let you.

## Linear types

Some values need more than freeing: an open file has to be closed, and a task waited for. Their types are marked `linear`.

A linear value is like a rental car: you have to return it, exactly once. Code that forgets to doesn't compile.

## Arenas

A parser can make thousands of small values and be done with all of them at once. Freeing them one by one is slow. An arena puts them in one block of memory and frees the block.

## Pages in this section

<div class="ov-cards">

| Page | Read it to |
|---|---|
| [Ownership](ownership) | Learn how borrows, moves and views work |
| [Views](views) | Read a value without copying it, and keep the view in a result or a field |
| [Ownership rules](ownership-rules) | Find out why the checker refused your code |
| [References](references) | See how borrowing differs from Rust's references and lifetimes |
| [Linear types](linear-types) | Define a type that has to be closed |
| [Memory](memory) | See sizes, arenas, buffers and sharing between threads |

</div>

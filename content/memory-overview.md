---
title: Memory overview
description: Blood frees a value when its owner goes away. There's no garbage collector, and you never call free.
---

Every value has one owner at a time. The compiler tracks who that is, adds the code that frees the value, and rejects code that would use it after that.

<figure class="ov" aria-label="The life of a list: made, borrowed, changed, moved and freed">
<ol class="ov-steps"><li><b>Make</b><code>let xs = [1, 2]</code><span>This function owns the list</span></li><li><b>Borrow</b><code>total(xs)</code><span>The call may read it</span></li><li><b>Borrow to change</b><code>add(mut xs, 3)</code><span>Only this call can use it until it returns</span></li><li><b>Move</b><code>keep(move xs)</code><span>The call owns it now</span></li><li class="end"><b>Freed</b><span>Where its last owner ends</span></li></ol>
</figure>

## Borrowing and moving

Unless you say otherwise, a function only reads its arguments. `mut` lets it change one and `move` hands it over, and you write the word both in the signature and at the call:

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

These are Rust's borrows and moves, without lifetimes to write. In Go or Python you could still use `xs` after the last line. Here that's a compile error, because `keep` owns it.

## Linear types

Freeing the memory isn't enough for an open file, which has to be closed, or a task, which has to be waited for. Types like these are marked `linear`, and code that forgets one doesn't compile.

## Arenas

A parser can make thousands of small values and drop them all together, and freeing them one by one is slow. An arena puts them in one block of memory and frees the block.

## Pages in this section

<div class="ov-cards">

| Page | Read it to |
|---|---|
| [Ownership](ownership) | Learn how borrows, moves and views work |
| [Ownership rules](ownership-rules) | Find out why the checker refused your code |
| [Linear types](linear-types) | Define a type that has to be closed |
| [Memory](memory) | See sizes, arenas, buffers and sharing between threads |

</div>

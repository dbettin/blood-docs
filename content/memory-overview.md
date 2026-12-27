---
title: Memory overview
description: Every value has one owner, which frees it, so Blood needs no garbage collector and you never call free.
---

The compiler follows each value from the line that makes it to the line that uses it last. It puts the free in for you and refuses code that would use a value after that.

<figure class="ov" aria-label="The life of a list: made, borrowed, changed, moved and freed">
<ol class="ov-steps"><li><b>Make</b><code>let xs = [1, 2]</code><span>This function owns the list</span></li><li><b>Lend</b><code>total(xs)</code><span>The call may read it</span></li><li><b>Lend to change</b><code>add(mut xs, 3)</code><span>The call may change it, and nobody else can look</span></li><li><b>Give away</b><code>keep(move xs)</code><span>The call owns it now</span></li><li class="end"><b>Freed</b><span>Where its last owner ends</span></li></ol>
</figure>

## Ownership in one example

Reading is the default. A call that changes a value says `mut`, and a call that takes it says `move`, both in the signature and where you call it:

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

If you know Rust, these are borrows and moves without lifetimes to write. If you know Go or Python, the new part is that a value you've given away is gone, and the compiler tells you when you forget.

## Values you have to finish with

Some values need more than freeing. A file has to be closed and a task has to be waited for. Those types are marked `linear`, and code that forgets one doesn't compile.

## When one free per value is too slow

A parser may make thousands of small values and drop them all together. An arena gives them memory from one block and frees the block in one go.

## Pages in this section

<div class="ov-cards">

| Page | Read it to |
|---|---|
| [Ownership](ownership) | Learn borrows, moves and views |
| [Ownership rules](ownership-rules) | Find out why the checker refused your code |
| [Linear types](linear-types) | Make a value nobody can forget to close |
| [Memory](memory) | See sizes, arenas, buffers and sharing between threads |

</div>

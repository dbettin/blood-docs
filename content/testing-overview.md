---
title: Testing overview
description: blood test runs plain tests, makes up inputs, tries every state of a design and cuts the power on a simulated disk.
---

All four kinds of test go in a `test` block next to your code, and `blood test` runs them. Start with the first kind and move right when the bug you're worried about needs it.

<figure class="ov" aria-label="Four kinds of test, from one input to every crash point">
<ol class="ov-steps four"><li><b>Example</b><code>assert f(2) == 4</code><span>Tries the one input you wrote</span></li><li><b>Property</b><code>(seed: u64)</code><span>Makes up inputs, and shrinks one that fails</span></li><li><b>Model</b><code>verify.Model</code><span>Tries every state your design can reach</span></li><li><b>Simulation</b><code>std.sim</code><span>Breaks the disk and the network on purpose</span></li></ol>
</figure>

## An example and a property

The first test checks one case. The second states a rule, and Blood looks for a number of rows that breaks it:

```blood
pub fn page_count(rows: u64) -> u64 { (rows + 24) / 25 }

test "26 rows need two pages" {
    assert page_count(26) == 2
}

test "every row fits on a page" (seed: u64, mut random: std.Tape) {
    let rows = random.pick(1000)
    assert page_count(rows) * 25 >= rows
}
```

## Tests don't touch your machine

Files, the clock and the network reach a function through [services](effects), so a test hands it versions that live in memory. A test that forgets one doesn't compile, so it can't write to your real disk by accident.

## Which one do I want?

| You're worried that | Write |
|---|---|
| A change breaks something that works | An [example test](testing#writing-a-test) |
| There's an input you didn't think of | A [property test](property-testing) |
| Two things happen in an unlucky order | A [model](model-checking) |
| The power fails halfway through a save | A [simulation](simulation#pulling-the-plug-during-a-save) |

## Pages in this section

<div class="ov-cards">

| Page | Read it to |
|---|---|
| [Testing](testing) | Write tests, use test layers and run `blood test` |
| [Property testing](property-testing) | Generate inputs and replay the one that failed |
| [Model checking](model-checking) | Check a design before you build it |
| [Simulation testing](simulation) | Test crashes, slow networks and full disks |

</div>

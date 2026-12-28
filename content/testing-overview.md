---
title: Testing overview
description: You write tests in test blocks next to the code they check and run them with blood test.
---

Most tests check one example. Blood can also generate the inputs, search every state of a design, or fail the disk and the network partway through a run.

<figure class="ov" aria-label="Four kinds of test, from one input to every crash point">
<ol class="ov-steps four"><li><b>Example</b><code>assert f(2) == 4</code><span>Checks the input you wrote</span></li><li><b>Property</b><code>(seed: u64)</code><span>Generates inputs, and shrinks one that fails</span></li><li><b>Model</b><code>verify.Model</code><span>Tries every state your design can reach</span></li><li><b>Simulation</b><code>std.sim</code><span>Makes the disk or the network fail</span></li></ol>
</figure>

## Example and property tests

The first test checks one case. The second states a rule for any row count, and Blood generates counts to try to break it:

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

## Files, clocks and networks

A function that reads files or the clock lists them in its `needs`. Each is a [service](effects), a set of operations the caller supplies, and a test has to `provide` all of them. If you leave one out, the test doesn't compile. It never falls back to your real disk.

## Which kind to write

| To catch | Write |
|---|---|
| A change that breaks working code | An [example test](testing#writing-a-test) |
| An input you didn't think of | A [property test](property-testing) |
| Events that arrive in a bad order | A [model](model-checking) |
| A crash halfway through a save | A [simulation](simulation#crashing-at-every-step) |

## Pages in this section

<div class="ov-cards">

| Page | Read it to |
|---|---|
| [Testing](testing) | Write tests, use test layers and run `blood test` |
| [Property testing](property-testing) | Generate inputs and replay the one that failed |
| [Model checking](model-checking) | Check a design before you build it |
| [Simulation testing](simulation) | Test crashes, slow networks and full disks |

</div>

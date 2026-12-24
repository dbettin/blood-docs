# qcvm

A virtual machine for Quake's game code, as a library. It loads a `progs.dat` and runs its functions. [bqcvm](../../apps/bqcvm/README.md) is a command around it, and [qcserver](../qcserver/README.md) a server on top of it, which can run whole levels.

It's also meant to learn Blood from: real work, in small files that say why they are the way they are. **[Take the tour](../../TOUR.md).**

## Using it

A call runs until the function returns. A builtin that needs more than the VM stops it instead, and the host answers:

```text
let vm = qcvm.Vm.new(progs.Program.from_bytes(bytes)?)
vm.start(function)?
while vm.resume()? is .Some(builtin) {
    match builtin {
        .SetOrigin => { .. }        // the host's own
        _ => vm.builtin(builtin)?   // maths, text, entities
    }
}
```

`vm.call(function)` is that loop for a program that needs no host. The caller provides a `Console` for what programs print.

## What it covers

- All opcodes of the original format (version 6).
- Every builtin that Quake offers to server code, and the commonest that later engines added, such as `strcat` and `sprintf`. They work as in [FTEQW](https://github.com/fte-team/fteqw), and [one table](builtins/table.blood) lists them all. The ones that need a level are in [qcserver](../qcserver/README.md).

## Speed

Five small QuakeC programs made up for this, on this VM (as `bqcvm`) and on the one that comes with [gmqcc](https://github.com/graphitemaster/gmqcc), which is C++ built with `-O3`:

| | bqcvm | gmqcc | bqcvm / gmqcc |
|---|---|---|---|
| Arithmetic | 3.6 ms | 5.4 ms | 0.66 |
| Calls | 6.6 ms | 9.4 ms | 0.70 |
| Vectors | 6.4 ms | 6.6 ms | 0.97 |
| Entities | 4.3 ms | 4.6 ms | 0.94 |
| Monsters | 5.5 ms | 7.7 ms | 0.71 |
| Geometric mean | | | **0.79** |

The same programs on a VM in Rust, the crate [qcvm](https://crates.io/crates/qcvm) 0.7.0. It has the same name as this package, but is no relation, and the table calls it `rust-qcvm`. It can interpret a program, as the others do, or compile it to machine code with its JIT:

| | rust-qcvm | bqcvm / rust-qcvm | its JIT | bqcvm / its JIT |
|---|---|---|---|---|
| Arithmetic | 61.9 ms | 0.06 | 5.9 ms | 0.61 |
| Calls | 84.5 ms | 0.08 | 19.2 ms | 0.34 |
| Vectors | 122.5 ms | 0.05 | 9.5 ms | 0.67 |
| Entities | 69.8 ms | 0.06 | 21.6 ms | 0.20 |
| Monsters | 105.1 ms | 0.05 | 39.7 ms | 0.14 |
| Geometric mean | | **0.06** | | **0.33** |

The crate is made to be easy to build into an engine, and its README says that it isn't made to be fast. It checks the type of each value as it runs, and asks the engine for each field of an entity. The JIT's times include compiling the program, which takes 1 to 6 ms.

Real game code gains less over gmqcc's VM. The AI of 36 of Quake's own monsters, with the engine's part done in QuakeC, took **0.85** of gmqcc's time. That was measured by hand, and isn't part of `bqbench`.

These are processor times from the performance cores of an Apple M4 Pro, without the time to start up. On its efficiency cores bqcvm and gmqcc's VM are closer. [`bqbench vm`](../../bench/README.md) measures the five again, and says how. Expect them to move, as the speed also depends on where a build happens to place the code in memory. gmqcc's VM is there to test its compiler, not to win races. [machine/loop.blood](machine/loop.blood) says where this one gets its speed.

In a real level the interpreter is a small part of the work, and most of the time goes to collision. `bqserver check` plays a minute of all 29 levels in Quake's second PAK in 0.15 seconds on that machine's 12 cores, which is 1.3 seconds of processor time.

## How it's checked

`blood test` needs nothing else, except that the first run fetches `verify`, Blood's own package for property tests. The tests write their own programs and levels, so they are also the shortest examples of how each part is used. (`blood lint` reads `verify` too, and all its advice is about that.)

[`bqbench fuzz`](../../bench/README.md) runs random programs here and on gmqcc's VM, from two or three compilers, and looks for differences.

## The Blood in it

| Feature | A good place to see it |
|---|---|
| Effects: `needs` lists everything a function can touch | [bqcvm/cli/commands.blood](../../apps/bqcvm/cli/commands.blood) |
| Services and layers: `main` provides the real system, tests an imaginary one | [machine/console.blood](machine/console.blood), [bqcvm/cli/commands_tests.blood](../../apps/bqcvm/cli/commands_tests.blood) |
| Parallel work: every level at once, with the results in order | [bqserver/cli/check.blood](../../apps/bqserver/cli/check.blood) |
| Typed errors: `fails`, `?` and `catch` | [bqcvm/cli/open.blood](../../apps/bqcvm/cli/open.blood) |
| Enums and exhaustive `match` | [qcserver/physics/turn.blood](../qcserver/physics/turn.blood), [qcserver/game/outbox.blood](../qcserver/game/outbox.blood) |
| Recursive enums and your own `Show` | [machine/expressions_tests.blood](machine/expressions_tests.blood) |
| Generics, traits, and enums that derive their own names | [machine/definitions.blood](machine/definitions.blood) |
| Value types and borrowing | [math/vec3.blood](math/vec3.blood), [machine/memory.blood](machine/memory.blood) |
| Constant tables | [progs/op.blood](../progs/op.blood) |
| Contracts: `requires` and `ensures` | [machine/calls.blood](machine/calls.blood), [builtins/random.blood](builtins/random.blood) |
| Safe code that is fast: sizes that let the compiler drop bounds checks, and `defer` | [machine/loop.blood](machine/loop.blood) |
| Budgets: a test that fails if the interpreter allocates | [machine/run_tests.blood](machine/run_tests.blood) |
| Fuzzing: damaged files never crash it | [progs/load_tests.blood](../progs/load_tests.blood), [qcserver/world/level_tests.blood](../qcserver/world/level_tests.blood) |
| Property tests: random programs against Blood's own answers | [machine/expressions_tests.blood](machine/expressions_tests.blood) |

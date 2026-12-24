# bloodline

[![CI](https://github.com/Aquilabot/bloodline/actions/workflows/ci.yml/badge.svg)](https://github.com/Aquilabot/bloodline/actions/workflows/ci.yml)

Tournaments you can correct, for [Blood](https://github.com/anomalyco/blood).

Someone enters the wrong score, and nobody notices until two rounds later. `bloodline` lets you fix the
old result and works out which later results still stand:

- **A later result keeps counting only while the same two players still meet in that match.**
- The others are set aside, not deleted. Undo the correction and they count again.
- `preview` tells you which matches a correction would affect before you make it.

It plans single elimination, double elimination, round robin and Swiss tournaments, and keeps the table.

> [!WARNING]
> This is an early 0.x library for a pre-alpha language. Blood makes no compatibility promises before
> 1.0, so a new compiler can break this package. It is built and tested with Blood 0.0.22.

## Try it

Download [`prototype/index.html`](prototype/index.html) and open it. It runs this library in the browser,
with walkthroughs of the awkward cases. The page is a prototype for testing the rule above; if you run
tournaments and it does something you wouldn't, please open an issue.

## Install

```sh
blood pkg add github:Aquilabot/bloodline@v0.1.0
```

The package has no dependencies and declares `caps: []`: it cannot touch files, the network or the clock.

## Example

```rust
let cup = bloodline.Tournament.new(["Foxes", "Owls", "Bears", "Wolves"], .Single { third_place: false })?

// Matches 0 and 1 are the semifinals: Foxes against Wolves, Bears against Owls. Match 2 is the final.
let _ = cup.report(0, bloodline.Score { home: 2, away: 0 })?
let _ = cup.report(1, bloodline.Score { home: 2, away: 1 })?
let _ = cup.report(2, bloodline.Score { home: 3, away: 1 })?
assert cup.champion() == .Some(0) // Foxes

// Wolves had won that semifinal. What would correcting it do?
let wolves_won = bloodline.Score { home: 0, away: 2 }
let impact = cup.preview(0, wolves_won)?
assert impact.voided == [2] && impact.champion_after is .None

// The final is open again, now between Wolves and Bears. The other semifinal still counts.
let _ = cup.correct(0, wolves_won)?
assert cup.ready() == [2]

// Undo it, and the final that was played counts again.
let undo = cup.correct(0, bloodline.Score { home: 2, away: 0 })?
assert undo.restored == [2] && cup.champion() == .Some(0)
```

This is [a test](src/example_tests.blood), so it stays true.

## Formats

| Format | What it does |
| --- | --- |
| `.Single { third_place }` | Knockout for any number of players from 2. The top seeds get the byes and can only meet late. |
| `.Double { reset }` | Out after two losses, from 3 players. With `reset`, the lower-bracket finalist has to win the final twice. |
| `.RoundRobin { legs }` | Everyone meets everyone, up to 16 times. Nobody plays twice in a round. |
| `.Swiss { rounds }` | Call `next_round` to pair each round from the current table. No rematches for the first `players / 2` rounds; later ones avoid them where possible. |

Leagues give three points for a win or a bye and one for a draw. Ties are broken by Buchholz (Swiss
only), score difference, then score. Players still level share a place, and a tie for first has no champion.

## API

| Function | |
| --- | --- |
| `Tournament.new(entrants, format)` | Names in seed order, best first. |
| `report(id, score)` | The result of a match that is `Ready`. |
| `correct(id, score)` | A new result for a match that is `Played`. |
| `preview(id, score)` | What `correct` would do, without doing it. |
| `clear(id)` | Takes a result back. |
| `next_round()`, `drop_round()` | Pairs the next Swiss round, or takes back one nobody has played. |
| `matches`, `ready()`, `standings()`, `champion()`, `finished()`, `set_aside()` | The current state. |
| `save()`, `Tournament.load(text)` | JSON for your database. `load` checks what it reads. |

`report`, `correct`, `clear` and `preview` return an `Impact`: the matches that were `voided`, `restored`
or `reseated`, and the champion before and after. When a call fails, the tournament does not change.
`blood map 'bloodline.*' --docs` lists everything.

**Swiss corrections:** once a round is paired it stays paired, because those matches really happened.
Correcting an earlier result changes the table and the pairing of rounds still to come.

## How it works

Only the results are stored, each with the two players who played it. Every seat, status and place is
worked out again from them after each change. That is why undoing works and why the order results arrive
in does not matter. Property tests check both on random tournaments: random reports, corrections and
cleared results, then undo everything and compare.

A finished 128-player double elimination loads, is worked out and saves again in 2 to 3 milliseconds in WebAssembly.

## Not here yet

Players who withdraw, group stages that feed a bracket, free-for-all lobbies, and best-of series beyond
a plain score. For Go, [brackets](https://github.com/Aquilabot/brackets) has group stages and lobbies,
but no corrections.

## Development

```sh
blood check && blood test
./prototype/build.sh   # needs Node, Clang 19+ and wasm-ld
```

[`wasm/`](wasm/) is a small JSON-in, JSON-out bridge for JavaScript. Its interface may change.

## License

[MIT](LICENSE)

# blood-raft (experimental)

[Raft](https://raft.github.io) for [Blood](https://blood-lang.org): several servers keep the same log, and go on
while a majority of them is up. Put the changes of your application in that log, and each server has the same state.

- **The rules do no I/O.** Requests, answers and the time go in. Records for the disk, requests for the other
  servers and entries for your application come out. You bring the network, so you can test all of it in one process.
- **A store for the disk** comes with it. It survives a power cut in the middle of a write, and refuses a file that was
  damaged in any other way.
- **Snapshots** keep the log short, and reach a server that was away for long in parts.

Blood is a pre-alpha. This package is young too: do not trust it with anything you cannot lose.

## Add it to your project

It needs Blood 0.0.20. Add it to `deps` in your `package.blood`, then run `blood pkg lock`:

```blood
Dep {
    name: "raft"
    source: .Git { url: "https://github.com/logres-io/blood-raft", tag: "v0.1.0", path: "raft" }
    caps: [.Fs]
},
```

## Drive a node

One lock around the core and the store is enough. Whatever happens to a node is one call to the core, and then this:

```blood
/// Saves what changed, and only then lets anyone know.
fn settle(mut core: raft.Core, mut store: raft.Store, mut app: Counter) needs { std.sys.Fs } fails { std.sys.IoError } {
    store.save(mut core)?
    let raft.Ready { restore, entries } = core.take_ready()
    if move restore is .Some(snapshot) { app = Counter.read(snapshot.state) }
    for e in entries { if e.data is .Some(change) { app.apply(change) } }
}
```

| What happens | Call |
|---|---|
| The node starts | `raft.Store.open(dir)`, then `raft.Core.new(id, others, raft.Rules {}, kept, seed, now)` |
| Time passes | `core.tick(now)`, again at `core.next_due()` |
| Another member asks | `core.on_ask(ask, now)` gives the answer. Send it after `settle` |
| There may be something for a member | `core.ask_for(member, now)`, after each change and at `core.ask_due(member)` |
| A member answered | `core.on_answer(member, ask, answer, now)` |
| A client wants a change | `core.propose(data)` gives its index, or nothing when this node does not lead |
| The log is long | `core.compact(state, now)`, with the state of your application after `settle` |

`Ask` and `Answer` have `write` and `read` for the bytes to send. Times are nanoseconds of a clock that does not go back.

A client may be told that its change is kept when `take_ready` gives the entry with that index **and** the term in which
it was proposed. If the node stops leading before that, or restores a snapshot past it, the outcome is not known.

**If `save` fails, or `core.broken` is not empty, stop the process.** Going on could break what others count on.

[`example/`](example) is all of this as a key-value store over HTTP.

## What it promises, and what it does not

- What a majority has on disk stays, in the same order on every server, as long as a majority of the disks does.
- Never start a server with an empty directory under the id of one that has voted. It would have forgotten its vote.
- There is no access control. Whoever can send an `Ask` to a node can change the log, so protect that connection.
- What a node has applied may be behind the others. To read the newest state, put the read in the log too.
- A snapshot is kept in memory, and `save` writes all of it at once. States of many megabytes make a node pause, and a
  leader that pauses for longer than `election_min` is replaced.
- Not there: changing the members of a running cluster, handing over the lead, and a vote before the vote, so a server
  that was cut off can cause an election when it comes back.

## How it is tested

`blood test` runs clusters of three and five in pretended time, while messages are lost, late and repeated, the network
splits, power fails in the middle of a write, and snapshots replace the log. No entry that a client was told of may be
lost, and no two servers may agree on different ones. For a longer run:

```sh
blood test --release -k 'told is kept' --seeds 0:300
```

`example/kill.py` does it with real processes. It kills (`kill -9`) and freezes servers while clients write:

```sh
blood build example.main --release -o build/example
python3 example/kill.py build/example --nodes 5
```

## Licence

[Apache 2.0](LICENSE).

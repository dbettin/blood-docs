# Circulation

Circulation helps devices catch up after working offline. Suppose you add
items to a shopping list on your laptop and your phone. When the devices
next exchange records, Circulation works out what each one
is missing and adds it once, even if a delivery arrives twice.

It is an experimental library for programmers using
[Blood](https://github.com/anomalyco/blood), an early-stage programming
language. It is not a sync app or a service. The [library](replica.blood) works
in memory. It cannot open files or use the network, and it needs no server.

| Circulation does | Your application does |
| --- | --- |
| Finds missing records and adds them in the same order on every copy | Chooses which records may be shared, and with whom |
| Ignores exact repeats | Saves data and moves it between devices |
| Refuses a delivery that contradicts a record it already has | Asks a person to settle competing edits |

Records are only ever added. Circulation does not merge the text of two edits,
and it does not check who sent something. **Receiving a record gives nobody
permission to open anything else.**

## Quick start

This runs a demo in memory, with no devices or network to set up. You need Blood
to build anything that uses Circulation, and Clang 16 or later. Follow Blood's
[setup steps](https://github.com/anomalyco/blood#get-started) and check
`blood --version`. Use the newest [release](https://github.com/anomalyco/blood/releases),
including prereleases.

```sh
git clone https://github.com/phren0logy/blood-circulation.git
cd blood-circulation
```

### Package setup

Blood keeps downloaded packages outside this folder. Run this once with
network access, from a checkout without local changes. Stop if
[package.lock](package.lock) changes.

```sh
blood pkg fetch &&
git diff --exit-code HEAD -- package.lock &&
blood pkg fetch --frozen
```

To test setup in isolation, set `BLOOD_PKG_CACHE` to a new empty directory
outside the checkout for the entire sequence.

### Run the demo

```sh
blood run demo.main
```

The [demo](demo/main.blood) uses an invented shopping list on three devices.
The laptop collects entries from the desktop and the phone. It sends the phone
two deliveries. The first is lost and the second arrives twice. On retry, the
laptop finds the gap and fills it.

```text
Phone before retry  Bread, Eggs
Desktop  Milk, Bread, Eggs
Laptop  Milk, Bread, Eggs
Phone  Milk, Bread, Eggs
```

The demo worked if the last three lists match. “Milk” was in the lost delivery,
and no item appears twice.

The three “devices” are variables in one program. The demo opens no network
connection and discards the lists on exit. It shares **every document** in each
copy. A document here is a named list, such as `shopping`. Each entry in it is
one **record**. The next example shares only some records.

## Use it in your own program

You do not need a copy of this repository for this. Start in a disposable
directory outside it. The last command downloads a published version of the
library.

```sh
blood new sync_demo
cd sync_demo
blood pkg add github:phren0logy/blood-circulation@b86ec998d9ac41a7dd94657a63dd83b40b455048 --name circulation
```

Replace the generated `main.blood` with this. The laptop shares two shopping
entries and keeps an invented diary entry to itself.

```blood
namespace sync_demo

pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, NotFound, circulation.Collision } {
    let laptop = circulation.Replica.new(1)
    laptop.append("shopping", "Bread")
    laptop.append("diary", "Private entry")
    laptop.append("shopping", "Milk")

    // One choice per record, oldest first. The diary entry stays behind.
    let reviewed = laptop.selected([true, false, true])?

    let phone = circulation.Replica.new(2)
    let first = phone.apply(reviewed)?
    let retry = phone.apply(reviewed)?
    std.sys.Stdio.write_out("added $first, retry added $retry\n")?
    std.sys.Stdio.write_out("${std.text.join(phone.lines("shopping"), ", ")}\n")?
    std.sys.Stdio.write_out("diary entries ${phone.lines("diary").len()}\n")?
}
```

`blood run` prints

```text
added 2, retry added 0
Bread, Milk
diary entries 0
```

A `Replica` is one copy of the history. A copy that creates records is a
**writer**. The other copy in an exchange is its **peer**. Give each writer
its own number. Never assign that number to another writer.

## Choose what to replicate

Each new record gets a counter value, called a tick, that is higher than any its
writer has seen. Records are ordered by tick, then by writer number. Two writers
can add the same text and both records are kept. If a delivery has different
content for a tick and writer already present, `apply` fails with `Collision`
and adds nothing from it.

- **Selected records.** Let the user review the records, then call
  [`Replica.selected`](selection.blood) and keep the batch it returns. Do not
  reuse the list of choices after an edit, because positions can shift and
  expose a different record. Check references in the text. A gap in the ticks
  can hint at other activity, even when the text stays private.
- **Entire history.** Use this only when every record may be shared. Call
  `source.batches_for(target, limit)` and then `target.apply(batch)` for each.
  `limit` is the most records per batch and must be above zero. All missing
  records are still held in memory. Each batch is added on its own, so plan
  again after an interruption.

## Recover safely

| Situation | Next step |
| --- | --- |
| The sender restarted | [Rebuild the exact selection](docs/sender-retry.md) from the saved review. Check that both sides still agree before sending again. |
| A delivery receipt may be out of date | [Ask what the receiver has now](docs/testing.md#receiver-rollback-over-pipes), within the permitted records. Past delivery does not prove the record is still there. |
| A backup was restored, or a copy was cloned | [Stop before adding records](docs/writer-recovery.md). Reserve a new writer number unless you can confirm exclusive use and the latest counter value. |
| An offline file delivery was interrupted | [Inspect the destination](docs/paired-link.md#inspect-an-interrupted-release). Keep conflicting files. Retry only with the original file and new approval from the receiver. |

A local save, a confirmed delivery and acceptance by the receiving application
are three separate events. Report only those you have checked.

## Optional delivery experiments

The library does not send anything. These labs show ways to do it. You need none
of them to use the library. Start with the first, which needs no network. The
later ones record research and assume networking experience. Use invented data
only.

- **[By file](docs/paired-link.md#offline-handoff).** The sender prepares a
  reviewed UTF-8 text file of up to 4 MiB. The receiver must approve those exact
  bytes before it is released. No network connection is opened.
- **[Resume a file transfer](docs/chunks.md).** Save checked pieces in
  a private folder and request only the missing ones. The same 4 MiB
  limit applies. A fresh receiver decision releases the complete file.
- **[Between two paired computers](docs/paired-link.md#send-a-reviewed-export).** This sends a
  reviewed text of up to 384 bytes over Tailscale, a private network service. You
  can also try it on one computer.
- **[Through Iroh](docs/iroh.md#receiver-controlled-pairing)**, an outside
  connection library. The receiver approves storing and then releasing one file.
  It needs a separate adapter that you trust. In one
  [trial between two networks](docs/iroh.md#automatic-path-selection), the
  connection started through a relay server and switched to a direct path. Allow
  automatic switching only if the user approves both routes.
- [Resuming over Iroh](docs/iroh.md#withdrawal-during-a-live-write) survived
  a sender kill mid-piece on loopback and through a public relay. A delayed
  receipt for identical bytes could not confirm the new attempt.
- [Public I2P via SAM](docs/i2p.md#public-i2p-trial) tried I2P, a network
  designed to hide who is talking to whom, through SAM, its interface for
  programs. The trial failed its first
  lookup. With fresh destinations in the reverse direction, it detected
  EOF at 4,096 bytes and verified a new 64 KiB stream from byte zero.
  Both routers ran on one host. Anonymity was not tested.
- [Slow-link reconciliation](docs/slow-link.md) looks for missing records with
  fewer back-and-forth messages. It runs two workers with
  separate stores. When a repair is too large or a concurrent edit makes
  it stale, the sender checks the history in smaller ranges before sending
  batches. [Grouping the questions](docs/slow-link.md#batching-exact-questions)
  reduced the oversized trial from 10,168 turns to 278. A restart uses
  the entries already saved.
- [Finding a device's address](docs/discovery.md) covers optional checks on
  an address reply. In the [live renewal trial](docs/iroh.md#live-renewal-before-a-delayed-answer),
  an old answer was refused even after permission was granted again.
  A [public relay trial](docs/iroh.md#public-lookup-during-resumable-delivery)
  also resumed a transfer after the sender stopped during lookup.
- [Many devices at once](docs/mesh.md) simulates 25 devices, a withdrawal
  while messages are in flight and a 30-day outage.

The [pair_protocol package](docs/bloodchat.md#package-boundaries) checks which
kinds of connection were approved. It opens no connections or files. Programs
that use only the library do not need it.

## Where other projects fit

Circulation does not need either of these applications.

- [Fibril](https://github.com/phren0logy/blood-fibril) is a catalogue that tags
  and searches files. It uses Circulation to record its tag edits and to
  exchange them offline. Fibril decides who may read each file.
- [Marrow](https://github.com/phren0logy/blood-marrow) is an offline scratchpad.
  In one [two-note trial](docs/paired-link.md#two-selected-notes) it hands a
  fixed export to a separate delivery program. Marrow keeps each draft's history
  and checks for conflicts.

Weftbook is a separate set of rules for handling shared notes. The
[rules for choosing and delivering records](docs/weftbook.md) are written here,
so you do not need its repository.

See [how the five Blood projects fit together](docs/blood-ecosystem.md).

## Verification

These checks are for people changing the library.

Check selection and refusal locally without opening sockets.

```sh
blood test selection_replay_tests.blood link_lab/publication_race_tests.blood link_lab/publication_race_proof_tests.blood link_lab/publication_crash_tests.blood link_lab/offline_tests.blood link_lab/offline_proof_tests.blood link_lab/partition_tests.blood link_lab/inbox_tests.blood --engine native
```

For full verification in a disposable development checkout, run
`blood run workflow.main -- verify`. It includes [loopback UDP tests](link_lab/socket_tests.blood),
process interruptions, lint and a build of `circulation-demo`.
See [testing](docs/testing.md) and the [handoff](HANDOFF.md) for replay.

The [claims ledger](CLAIMS.md) separates bounded proofs from sampled
schedules and observed drills. The [combined recovery proof](workflow/recovery_model_tests.blood)
assumes one route and atomic file replacement. A successful handoff or
process restart cannot establish power-loss durability.

### Proof requirements

Every new or changed replication, delivery, reconciliation or persistence
guarantee requires an [executable proof](AGENTS.md#proof-requirements)
using Blood’s locked `verify` package. Check the implementation directly
or against an independent model. Require `Proved` and exhaustion of the
declared finite domain. Record assumptions and gaps in the claims ledger
and include the proof in the uncached workflow.

[Blood Oath 0.7.4](docs/oath.md) separately checks range splitting,
the last pending index and the decision to use an address hint. It runs
outside the normal verification workflow.

See the [roadmap](docs/ecosystem.md#circulation-roadmap),
[reconciliation costs](docs/reconciliation-costs.md) and
[upgrade checklist](docs/upgrading.md).

## Credit

[Fibrine by elcoosp](https://github.com/elcoosp/fibrine/tree/66e3eeabaa8fa407a6ba36e83f3ea1d67df6c53f)
inspired the claims ledger, merge laws, differential and mutation tests,
range reconciliation and package boundaries. Only the
[comparison tests](comparison/differential_tests.blood) use its pinned OR-Set.

- The [BloodChat whitepaper](https://github.com/bloodchat/core/blob/aa8fcf3/WHITEPAPER.md)
  inspired the [separation of
  route permissions from the path a connection actually used](docs/bloodchat.md).
- [I2P](https://i2p.net/en/docs/api/samv3/) defines SAM. [i2pd](https://github.com/PurpleI2P/i2pd) supplied the isolated routers.
- [Iroh](https://github.com/n0-computer/iroh) supplied the encrypted
  connections and signed address lookup in our [live trials](docs/iroh.md#live-public-discovery).
  Its public services help one device find another by ID. Finding a device
  gives it no permission to send or open a file.
- [Bloody Agents](https://github.com/hlix-ai/bloody-agents) inspired
  [tests for interrupted writes and retries](docs/ecosystem.md).
  [Coag](https://github.com/elcoosp/coag) lets us [replay the sequence
  of events](docs/coag.md) that exposed a failure.

## License

[MIT](LICENSE) © 2026 Andrew Nanton.

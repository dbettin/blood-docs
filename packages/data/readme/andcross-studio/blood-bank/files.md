# Blood Bank

![Blood Bank: a data store for apps written in the Blood programming language. Quit, run it again, and the note is still there.](art/blood-bank.png)

A data store for apps. Written in [Blood](https://blood-lang.org), for apps written in Blood. A screen never makes a request, opens a file or waits: it reads what is there and draws it. Another thread fetches, keeps, prepares and saves, and
gets ready what is likely to be opened next. (Nothing to do with hospitals, or with the event bus called bloodbank.)

> **This is early, and so is Blood**, which is before its 1.0 and changes without warning. It has been tried in few places, never in a published app, and its names will still change. It is written for Blood 0.0.20.

## A list, what its rows open, and a saved note

```blood
const LIST: u32 = 0
const PLANT: u32 = 1
const NOTES: u32 = 2
fn rules() -> Vec<bank.Rules> { [bank.Rules {}, bank.Rules {}, bank.Rules { records: true }] }

fn list(mut d: bank.Desk<Text>, mut ui: Ui) {
    let key = bank.Key { collection: LIST, section: 0 }
    d.watch(key)
    match d.read(key) {
        .Here(t) | .Old(t) => { for i in 0..t.lines.len() { ui.opens(t.lines[i], bank.Key { collection: PLANT, section: i }) } }
        .Not(a) => ui.waiting(a)
    }
}

fn plant(mut d: bank.Desk<Text>, mut ui: Ui, n: u64) {
    let (page, notes) = (bank.Key { collection: PLANT, section: n }, bank.Key { collection: NOTES, section: n })
    d.watch(page)
    d.watch(notes)
    match d.read(page) { .Here(t) | .Old(t) => { for i in 0..t.lines.len() { ui.row(t.lines[i]) } }, .Not(a) => ui.waiting(a) }
    if d.records(notes) is .Here(p) { for r in p.records { ui.row("note: ${std.text.from_utf8_slice(r.body) ?? ""}") } }
    if ui.typed is .Some(note) { let _ = d.write(notes, bank.Id { hi: 0, lo: ui.now }, .Some(std.bytes.of_str(note))) }
}
```

That is both screens of [`example/garden.blood`](example/garden.blood). To run it, with [Blood 0.0.20](https://github.com/anomalyco/blood#get-started) and Clang 16 or later:

```sh
git clone https://github.com/andcross-studio/blood-bank && cd blood-bank
blood build garden.main -o garden
./garden     # pages come from a slow made-up API that the program serves itself
./garden     # now from the device, and your note is still there
```

It draws no window: it prints each frame that differs from the one before. On a slow or busy machine the program can end before a page or a note has come; it's there the next time. `./test.sh` runs every test, and this example twice.

## Add it to your project

```sh
blood pkg add github:andcross-studio/blood-bank@v0.1.1 --path bank                                              # the store: it touches nothing by itself
blood pkg add github:andcross-studio/blood-bank@v0.1.1 --path files --name bank.files --caps Fs                 # plain files to keep things in
blood pkg add github:andcross-studio/blood-bank@v0.1.1 --path rig --name bank.rig --caps Net,Clock,Scheduler    # threads and local HTTP, to try it with
```

## The four things a screen meets

A **key** is a collection's number and a section's: a list, a page, a map tile, a day's notes.

| | |
|---|---|
| `watch(key)` | Said each frame by whoever shows it. It is fetched, kept here and kept up to date; what nobody says any more is let go. What is said first comes first. |
| `read(key)` | In the same frame: `Here`, `Old` (shown while its source is asked if it has changed) or `Not`. A section of records is read with `records(key)`. |
| `write(key, id, bytes)` | Shows at once, and is saved. `.None` removes the record. |
| what a row opens | The UI kit says it for all rows, once a frame, with `openings`: which key, where on the screen, whether a finger is on it. Screens don't call it, and nobody says "fetch this". |

What is written in one frame is saved together or not at all. While changes keep coming they are saved twice a second, so that is the most typing a kill can take. `stuck()` says when changes can't be saved, and whether the device is full.

**Lists of records**, sorted, filtered and searched off the drawing thread, are a part of their own ([`bank/lister.blood`](bank/lister.blood)): `ask(list, …)` says what is shown and `rows(list)` gives a window of rows ready to draw.

`Not` holds an `Absent`. No other package can make one, so a loading state can only be drawn when the store says there is something to wait for.

What you write besides: `Rules` for each collection, `prepare` (from a section's bytes to what you draw, run off the drawing thread), and in an app the network: `Wire`, two calls, over your
platform's own HTTP. `bank.rig` has threads and plain HTTP **to this machine only**, for trying things.

## Where things are kept

You choose. `Engine` ([`bank/engine.blood`](bank/engine.blood)) is all the bank asks of a store, six calls and one it can do without, each with what it promises. The one that matters is `save`: *these changes together, all or none, and once it returns no kill
and no power cut undoes them*.

| engine | |
|---|---|
| `bank.files` | plain files in a folder of their own |
| `bank.proof`'s `InMemory` | 66 lines, for tests: it refuses when told to |

To write another, put it through `bank.proof`: `Book.live` uses it hard, then you kill it however it can be killed, open it again, and `Book.after` says whether it kept its word. A store you only read from can stand in front of another as an engine that answers `get` for its own
collections and passes the rest on.

**When something isn't there and you don't know why**, `clerk.explain(key, now, wall)` says it in a line:
`1/12: not here; it failed, 2 times running; to be asked again in 1.4 s; watched for 3.1 s`.

## What it guarantees

Each is a test that runs from a seed, and the same seed is the same run.

1. **A write called saved is there** after the process is killed or the power goes, at any step of saving. Of those since, all or none of each save are there.
2. **A write is never refused.** With a full or failing disk it waits in memory, shows, and is saved when the disk will take it.
3. **What the UI shows of its own records has every change made to them.**
4. **The UI never holds more of a collection than its `hold`**, not for one frame.
5. **One thing is one request**, however many want it. A touch goes before a guess. What nobody wants is called off.
6. **Late, repeated, reordered or broken answers** never show as anything but the section they are of.
7. **Left in peace it gets there:** all that is watched arrives, all that is written is saved.
8. **A damaged file never traps**, costs only what was on the damaged part, and is set aside. (`bank.files`)
9. **What is kept is compared with what is live**, at once when it is opened and old, and a day after at the latest, whatever its source said. What has changed replaces it when nobody is on it.
10. **"Not found" means try again**, after a pause that grows. It is never kept, and never costs you what you have.
11. **A frame allocates nothing**, unless it writes, or lands a page that lacks more than sixteen of your changes.

## If you hold it wrong

- **`bank.files` makes one folder, also called `bank.files`, in the folder you give it,** and never reads, writes, renames or removes anything beside it, whatever is there. Don't keep files of your own in that one.
- **Withdrawing a collection deletes its fetched answers, at once.** Never records, and never another collection's. A new number for a collection doesn't move what was kept under the old one.
- **Two programs on one folder isn't supported.** The second to save is refused, and says so (`stuck()`), rather than writing over the first. It is a check, not a lock: two saves at the very same moment can still lose one.

## What it doesn't do yet

- **It has been tried in few places.** Its tests run on Linux and macOS. On an iPhone it has had one short trial, of an earlier version: 200 records saved and read again. It has never run on Windows, or in a browser with more than one thread.
- **It isn't a sync engine.** Nothing is sent to a server, merged between devices or encrypted, and there are no queries or joins.
- **A write is only in memory until `saved` reaches the number `write` gave:** a few milliseconds, or half a second while changes keep coming. An app about to be stopped sets the clerk's `pace` to 0 and waits for that.
- **"The power goes" is Blood's simulated disk.** Nobody pulled a plug, and a drive that lies about flushing can't be helped.
- **On a disk that is nearly full,** one big change can hold back the small ones that wait with it. They show, but are lost if the program closes before there is room.
- **After the disk was full, it can take up to 32 seconds to try again,** unless you call `unlocked()`.
- **One changed bit can cost the record it is in.** The damaged file is set aside whole, and there is no second copy.
- **Room is limited:** all the collections' `hold`s together may not pass 128. A rule covers a whole collection, never a part of one.
- **A list's counts can be one too many** for a frame or two, after a change to a row outside the window.
- **There is no way only to hide a collection.** Withdrawing it deletes its fetched answers at once.
- **`bank.rig` makes only two requests at once,** whatever the rules allow. It's for trials.
- **An answer isn't always kept at once:** it waits until all that is wanted has come, or more than four wait. Killed before that, those are fetched again.
- **A slow drive holds everything up.** One thread both saves and answers, so no new page or row comes while a save waits for the drive. What is on the screen stays, and scrolling goes on. While something was being saved, new rows of a list took up to
  1.2 seconds to come, on a busy shared Linux machine with a slow drive; with nothing being saved, about 8 milliseconds. We measured that with a program that isn't in this repository, so you can't repeat it from here.
- **After a very large save, small ones are slow for a while,** until the journal has been folded. They are safe, but `saved` is told late.
- We have compared its speed with nothing, so we claim none.

## How well it guesses

A simulated reader, at human speed, on a made-up network ([`proof/opening_tests.blood`](proof/opening_tests.blood)): how often was a row they opened whole in its first frame, the first time it was ever opened?

| whole in its first frame, of 40 openings | without guessing | guessing, within 64 KB |
|---|---|---|
| a row of a list, good network | 5% | 100% |
| a row of a list, poor network | 5% | 12% |

**It doesn't help where a screen has very many things to open.** Of 32 taps on one of a page's 200 words, none was whole in its first frame, as guessing at 200 things costs too much; only the tap itself starts the fetch. And guesses cost
something: on the good network, 17 KB fetched and never used for each row opened.

It is a simulation, so it doesn't depend on the machine. `blood test proof/opening_tests.blood --engine native --release --show-output` prints every run: add up `whole` and `opened` in the `ROWS` lines for budgets 0 and 65536. Real
people and real networks haven't been measured.

## More

[How it works](DESIGN.md) · [Contributing](CONTRIBUTING.md)

The idea of a live view with optimistic writes over kept data comes from [TanStack DB](https://tanstack.com/db); none of its code is here. If you need sync or queries, use that or one of its kind.

## Licence

[CC0 1.0](LICENSE): use it for anything. What came from where is in [LICENSES.md](LICENSES.md). Blood is made by [Anomaly](https://github.com/anomalyco/blood); this isn't part of it, or endorsed by them.

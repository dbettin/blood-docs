# spell

Programs in plain JavaScript that call tools, for an agent's `run` and for automations. It decides what a program may
do, what a person has to be asked and in which words, and keeps a run as bytes while it waits. It has no capabilities:
the host (`packages/coven`) sends the calls it names and hands back the answers.

`guide.md` is for the agents that write programs. The engine is `vendor/psychoscript`.

## Functions

| | |
|---|---|
| `begin(book, program) -> (Run, Turn)` | Starts a program |
| `run.answered(book, call, answer) -> Turn` | A service answered |
| `run.decided(book, question, choice) -> Turn` | A person answered |
| `run.recover(book) -> Turn` | After a restart, once per run that is not over |
| `run.stop(why) -> Turn` | The turn ended or a person stopped it |
| `run.save() -> Vec<u8>`, `load(bytes) -> Result<Run, str>` | The run as bytes |
| `run.told(book) -> str`, `run.failed() -> bool` | The answer for the agent |
| `run.record(book) -> json` | What it did, for the chat and Activity |
| `run.state()`, `run.calls()`, `run.output_from()` | |
| `find(book, query, most) -> Vec<Tool>`, `signature(book, tool) -> str` | Looking tools up |
| `brief(book) -> str`, `RUN_TOOL` | What an agent's prompt and tool list get; as long for 3 tools as for 1,000 |
| `trouble(code) -> str` | A syntax error, before a program is stored |
| `mentions(book, code) -> Vec<Tool>` | Tools a program names, for the card that asks to allow an automation |

| `work(Job) -> Done` | All of these as one piece of computing, for a host that has it done on another thread: the news for a run, and what came of them |
| `run.asleep()`, `run.words()`, `run_of(words)` | The program and the rest of the run apart, so that a host only wakes the program when it goes on |
| `run.lose(why)` | Ends a run whose program cannot go on after a restart |

A `Turn` has `send` (calls to send now), `ask` (the open question, the same until it is answered), `allow` (what a
person allowed for good), `cancel` (calls under way nobody needs any more) and `done`.

## What coven does

1. **Fill a `Book`** from the records each time, so that changes in the settings count at once. A `Service` per bond
   (`id`, `title`, `why` when it is not ready), `vampi` with `place: .Own`, and one with `place: .Web` for tools that open
   any address. A `Tool` per tool: `mode` as today, `reads` from `writes`, `repeat` from the MCP annotation
   `idempotentHint`, `from` from the grants below. `secrets` holds every key and token of the bonds.
   A bond may not have the id `vampi` or `web`.
2. **After every step, in one transaction, save before sending**: store `run.save()`, store `allow`, show or remove the
   question. Only then send `turn.send`. In the bytes those calls count as sent, and that is how a restart knows what may
   have happened.
3. **Answers**: `run.answered(book, call, Answer { words, data, failed, from })`. `from` names further services the data
   came from, for records a feed filled.
4. **`turn.done`**: answer the agent with `told`, keep `record`, delete the bytes.
5. **At start**: `load` and `recover` every run that is not over, then as in 2.
6. **When a chat's turn ends** or a bond is removed: `stop` for the runs of that chat. An automation's run has no chat
   and stays until it is over or stopped.

Records to keep:

| Record | Fields |
|---|---|
| `spells/<id>` | `chat` and `rpc`, or `cron`/`feed`; `state`; `question` (`id`, `title`, `detail`, `choices`); `record`; `at` |
| its bytes | in a table or `meta` that no record tool reaches: they hold services' data |
| `asks/<id>` | as for calls today, with `ask` = `spell:<run>:<question>` and the question's choices as options |
| the tool's grant | `mode: auto`, and `from`, the services whose data may go there every time |
| `crons/<id>`, `feeds/<id>` | `code` in place of `do`/`then`. Its text is part of the terms a person allows |

An agent's program that stops waiting for `run` changes nothing: the same code asked for again in the same turn picks
the run up, as with calls today.

`glue_tests.blood` is this in small, with a fake store and fake services.

## Rules

- A tool set to `Ask` asks. One set to `Auto` asks only when it would send on what another service said, or when such
  data decided that it is called. Vampi's own tools take data from anywhere, since a person can undo them.
- One question covers everything that waits, and what the program would do next, which is found out by running a copy of
  it ahead with made up answers. A yes counts for exactly the calls in the list, once each.
- "Always" is offered for one tool at a time, never for sending a service's data to the open web.
- After a no the tool is refused for the rest of the program.
- After a restart, calls that read or are safe to repeat are sent again. About others that were under way the person is
  asked, with the words "may have happened already". What they leave is not asked again; the program gets an error.
- A question the settings answered in the meantime is replaced, so a late answer to it sends nothing.
- Labels follow values through every built-in of the engine, or the engine reports that they were lost; `washing_tests.blood`
  tries some 330 ways to lose them. Once a program has made a choice that depended on a service's data, everything it
  sends afterwards counts as depending on it.

## Limits of this

- A program may hold 8 MB while it waits.
- What a program returns goes to the agent, as every tool's answer does today. `Program.seen` makes later calls to the
  web ask, if coven fills it from `output_from`.
- Data from a service that is stored in Vampi is Vampi's from then on, unless coven names its source in `Answer.from`.
- A saved run belongs to the engine that wrote it. If an update changes the engine's built-ins, a run that waited ends
  with an error that says so and lists what was done.

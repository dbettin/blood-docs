# blood-generation

Pure, model-independent generation controls for [Blood](https://blood-lang.org) 0.0.19: a bounded token budget with EOS and cancellation handling, plus an incremental UTF-8 stop-sequence stream.

The library does not tokenize, sample, call a model or perform I/O. The driver supplies each chosen token id and each text chunk. There are no dependencies, no FFI and no required host capabilities.

## Layout

```text
workspace.blood                 standalone workspace
generation/
  package.blood                package manifest
  generation.blood             library implementation
  generation_tests.blood       budget and streaming tests
Makefile                       check, lint, test and release-test targets
```

## Budget API

```blood
generation.Budget.new(prompt: u64, max_new: u64, capacity: u64, eos: u32) -> Budget fails { generation.Error }
budget.push(token: u32) -> bool fails { generation.Error }
budget.done() -> bool
budget.count() -> u64
budget.cancel()
budget.reason() -> str
```

`generation.Error { pub message: str }` reports invalid setup or an invalid push.

- `prompt` is the number of prompt tokens already occupying the context window; `capacity` is the total token capacity.
- The effective allowance is `min(max_new, capacity - prompt)`. Asking for more new tokens than the remaining capacity simply stops at the capacity bound.
- `new` fails when `prompt > capacity`. Zero allowances are valid: `max_new == 0`, `prompt == capacity`, or both zero produce an already-finished budget with reason `"length"`.
- `push` accepts one token, increments `count()` (EOS is counted), and returns whether to continue **after** accepting it. It returns `false` for the EOS id (`"stop"`) or when the last allowed token has just been accepted (`"length"`). If EOS arrives on the final allowed token, `"stop"` wins.
- Finished budgets are immutable: pushing again fails with `generation.Error`, changes neither count nor reason, and is safe for a driver that accidentally continues past the stopping signal.
- `cancel()` is idempotent and non-failing. It turns a running budget into `"cancelled"` with its count so far. A budget that already finished keeps its original reason (`"stop"` or `"length"`).
- `reason()` is always one of `"stop"`, `"length"`, `"cancelled"` or `"running"`. `done()` is true exactly when the reason is not `"running"`.

The normal driver loop is:

```blood
let budget = generation.Budget.new(prompt_len, 256, 4096, eos_id)?
while !budget.done() {
    let token: u32 = next_token()
    if !budget.push(token)? {
        break
    }
}
let reason = budget.reason()
```

## Streaming stop sequences

```blood
generation.StopStream.new(stops: [str]) -> StopStream fails { generation.Error }
stream.feed(chunk: str) -> str
stream.finish() -> str
stream.stopped() -> bool
stream.matched() -> Option<str>
```

`StopStream` detects stop strings even when they are split across arbitrary text chunks, while emitting text as early as is safe.

- `new` rejects empty stop strings, since they would match before any text. An empty list is valid and passes all text through; duplicate stops are allowed.
- `feed` appends a valid UTF-8 chunk, returns the newly safe-to-emit prefix, and holds back only the longest suffix that could still become a prefix of a stop string. It never emits partial UTF-8 code points.
- When any stop completes, `feed` returns only the text before it and the stream closes: later `feed` and `finish` calls return `""`, `stopped()` becomes true, and `matched()` returns the winning stop sequence. If several complete, the earliest ending offset wins; ties prefer the longer stop (the earlier start), then declaration order.
- If no stop matches, `finish()` flushes the remaining held-back text and closes the stream. After `finish`, `feed` is ignored and `stop` can no longer match.

```blood
let stream = generation.StopStream.new(["</s>", "\n\nUser:"])?
let visible = ""
for chunk in chunks {
    visible.push(stream.feed(chunk))
    if stream.stopped() {
        break
    }
}
if !stream.stopped() {
    visible.push(stream.finish())
}
```

## Build and test

Requires Blood 0.0.19 (`~/.blood/bin/blood` by default):

```sh
make check         # type and ownership check
make lint          # zero lint findings
make test          # dev test run
make test-release  # optimized test run
make verify        # all of the above
make clean         # remove local Blood store caches
```

Override the compiler with `make BLOOD=blood verify`.

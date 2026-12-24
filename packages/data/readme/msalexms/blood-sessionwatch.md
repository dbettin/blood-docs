# blood-sessionwatch

**Terminal session watching for Blood.** Tells when a long command finished, and when a dropped SSH connection is worth reopening. No clock, no I/O, no dependencies.

Requires Blood 0.0.19. Blood is pre-alpha, so expect this library to change with it.

## Install

In your `package.blood`:

```blood
deps: [
    Dep { name: "sessionwatch", source: .Git { url: "https://github.com/msalexms/blood-sessionwatch", tag: "v0.1.0" } }
]
```

Then run `blood pkg lock`.

## Use

```blood
let w = sessionwatch.Watch.new(now)
w.output(now)                       // each time the session prints
if w.finished(now) is .Some(ran) {  // each tick
    notify("output stopped after ${sessionwatch.human(ran)}")
}
// when ssh ends:
if sessionwatch.is_drop(code) && w.was_connected(now) {
    // wait sessionwatch.retry_delay(tries), then open it again
}
```

## API

| API | What it does |
| --- | --- |
| `Watch.new`, `output`, `input` | Tell it what happens in the session |
| `Watch.finished` | How long the command ran, once, when its output stops |
| `Watch.is_busy`, `deadline` | Whether output is coming, and when to ask again |
| `Watch.was_connected`, `is_drop`, `retry_delay` | Whether to reopen an SSH session, and after how long |
| `human` | A length of time for people |

## Behaviour

- A long command is output that kept coming for 10 s and then stopped for 2.5 s. A command that
  prints nothing while it works is not noticed.
- `ssh` does not say when it has connected. A session counts as connected when somebody typed in
  it and it lived 30 s, so an unanswered password prompt is not retried forever.
- Three attempts, after 2, 5 and 12 s.
- Times are nanoseconds you pass in.

## Develop

```sh
blood test
```

## License

MIT, see [LICENSE](LICENSE).

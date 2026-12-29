<div align="center">

<img src="docs/assets/cover.svg" alt="hemocyte: background jobs for Blood" width="100%">

<br>

[![check](https://github.com/Fred-grais/hemocyte/actions/workflows/check.yml/badge.svg?branch=main)](https://github.com/Fred-grais/hemocyte/actions/workflows/check.yml) [![Blood 0.0.25](https://img.shields.io/badge/Blood-0.0.25-ed2344)](https://github.com/anomalyco/blood) [![Status: first version](https://img.shields.io/badge/status-first_version-f0c27b)](#good-to-know) [![License: MIT](https://img.shields.io/badge/license-MIT-a98a90)](LICENSE)

**[Install](#install)** · **[Use it](#use-it)** · **[When things fail](#when-things-fail)** · **[Good to know](#good-to-know)** · **[Contributing](#contributing)**

</div>

`hemocyte` runs work in the background of a [Blood](https://blood-lang.org) program: sending mail, building reports, calling slow services. Jobs are rows in your own database, so there is no extra server to run.

<div align="center">
<img src="docs/assets/demo.svg" alt="A session: an app adds two jobs, which wait in its database. Then a worker, a separate process, does both" width="820">
<br>
<sub><code>mailer</code> is the <a href="examples/mailer/main.blood">example program</a>. The output is real, the colors and comments are the picture's own.</sub>
</div>

## Highlights

- **No extra server.** It uses the PostgreSQL or SQLite database your program already has.
- **Saved with your data.** Add a job inside a transaction, and it exists only if the transaction commits.
- **Checked by the compiler.** Jobs are an enum, so a job nobody handles doesn't compile.
- **Survives crashes.** When a worker is killed, another one takes over its jobs.
- **Retries.** A failed job is tried again, after longer and longer waits. One that never works is kept for you to look at.
- **Easy to test.** Run everything that is due in one call, on a database in memory.

> [!WARNING]
> This is a first version that nobody has used in production, and Blood itself is pre-alpha. The PostgreSQL client relies on Blood's cryptography, which is unaudited.

## Install

There is no release yet, so name a commit. In your `package.blood`:

```blood
deps: [
    Dep { name: "hemocyte", source: .Git { url: "https://github.com/Fred-grais/hemocyte.git", rev: "17337d68442958301ed81cdc7eca3f71200ed568", path: "hemocyte" }, caps: [.Clock, .Process, .Scheduler] }
    Dep { name: "sql", source: .Blood, caps: [.Clock] }
    Dep { name: "sql.sqlite", source: .Blood, caps: [.Clock, .Fs, .Stdio] }
]
grants: [
    Grant { via: ["sql.sqlite", "bsqlite"], caps: [.Clock, .Fs, .Stdio] }
]
```

Then run `blood pkg lock`. For PostgreSQL, copy the `sql.pg` and `pg` lines from [the example](examples/mailer/package.blood) and its grants from [`workspace.blood`](workspace.blood).

## Use it

**1. Say what the jobs are, and how to do them.** What they use, such as a mailer or the database, goes in the layer's `needs`:

```blood
@derive(std.Json)
pub enum Task {
    Welcome { to: str },
    Report,
}

pub layer Tasks: hemocyte.Handler needs { Mailer } {
    fn perform(job: hemocyte.Job) fails { hemocyte.Failed } {
        match job.read<Task>()? {
            .Welcome { to } => Mailer.send(to, "Welcome!")
            .Report => fail hemocyte.Failed { why: "not written yet" }
        }
    }
}
```

**2. Add jobs**, here in the same transaction as the user they are for:

```blood
sql.tx_write { tx =>
    let _ = tx.exec(sql"INSERT INTO users (email) VALUES ($email)")?
    let _ = hemocyte.enqueue_in(tx, Task.Welcome { to: email.clone() })?
}?
```

**3. Run a worker**, in this program or another one:

```blood
hemocyte.Worker {}.run()?
```

It does 5 jobs at once until SIGINT or SIGTERM, then lets the running ones finish.

| Call | Does |
|---|---|
| `hemocyte.setup()?` | Creates the table. Run it once when you deploy |
| `hemocyte.enqueue(job)?` | Adds a job |
| `hemocyte.enqueue_in(tx, job)?` | Adds a job that exists only if `tx` commits |
| `hemocyte.enqueue(job, .{ delay_ms: 60_000, queue: "slow", max_attempts: 3 })?` | The same, with options |
| `hemocyte.Worker { queue: "slow", concurrency: 10 }.run()?` | Works on another queue, 10 jobs at once |
| `hemocyte.Worker {}.drain()?` | Runs what is due and returns, for tests |
| `hemocyte.counts()?`, `dead()?`, `retry(id)?`, `discard(id)?` | Look after jobs that failed every attempt |

## When things fail

**A job fails.** It is tried again after 15 s, then 30 s, then a minute, doubling up to a day. After 10 attempts it is dead: kept with its reason until you retry or discard it.

**A worker dies.** Its jobs are held by a lease of 60 s. When that runs out, another worker takes them:

<img src="docs/assets/crash.svg" alt="Worker 1 is killed while doing a job. Its lease runs out, and worker 2 does the job again" width="100%">

<br>

So **a job can run more than once**: a worker can die after the work, but before saving that it's done. Make repeats harmless.

## Good to know

- A handler that crashes, for example by dividing by zero, ends the whole worker, as everywhere in Blood. Run workers under something that restarts them.
- Workers compare times, so their machines' clocks should agree to within a few seconds.
- Jobs and failure reasons are saved as plain text. Keep secrets out of them.
- Not there yet: cron schedules, unique jobs, priorities, and waking a worker at once. Workers look for jobs every second.

## Contributing

```sh
sh tools/setup.sh   # Blood 0.0.25, Clang and the packages
sh tools/check.sh   # every test
```

The database tests start real workers on SQLite and PostgreSQL, kill one in the middle of a job, and check that no job is lost. After changing what the example prints, redraw the pictures with `python3 tools/make-images.py`.

To report a security problem, see [SECURITY.md](SECURITY.md).

## License

[MIT](LICENSE), © 2026 Grais Frédéric. The pictures use [JetBrains Mono](https://github.com/JetBrains/JetBrainsMono), under the [SIL Open Font License](docs/assets/font/OFL.txt).

<div align="center">
<br>
<img src="docs/assets/logo.svg" alt="" width="56">
</div>

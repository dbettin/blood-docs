---
title: Blood vs Go
description: Go lets a goroutine outlive the code that started it and frees memory with a garbage collector, while Blood ties every task to a block and checks ownership.
---

Go and Blood both build a single native binary and both put concurrency in the language. A goroutine runs until it returns, whether or not anyone is waiting for it, while a Blood task belongs to the block that started it and can't outlive it. The other big differences are memory, where Go has a garbage collector and Blood checks ownership, and age: Go 1 code has kept compiling since 2012, and Blood is pre-alpha.

The Go examples were compiled with Go 1.27.5 and the Blood examples with {{VERSION}}.

<div class="pane" data-tab="Overview">

## Side by side

<div class="cmp go">

| | Blood | Go |
|---|---|---|
| Stability | Pre-alpha. Any release can break your code | Go 1 code has kept compiling since 2012 |
| Memory | Ownership, checked while compiling, with [known gaps](ownership#what-the-checker-refuses) | A garbage collector |
| Starting work | `all`, `race` and `fork`, inside a block that waits for them | `go`, which starts a goroutine nothing waits for |
| Cancelling | A block cancels its own tasks | A `context.Context` you pass along and check |
| Data races | A task can't change a local it shares, checked while compiling | Found by `go test -race` in the code your tests run |
| Errors | `fails { A, B }` names each one | `error`, which doesn't say which |
| Missing values | `Option<T>`; there's no null | `nil` pointers, maps and interfaces |
| Enums | Variants can carry data, and `match` checks you covered them all | Constants with `iota` |
| Integer overflow | Stops the program | Wraps around |
| Outside services | Listed in the signature with `needs` | Not in the signature |
| Interfaces | Traits with static dispatch only; no trait objects yet | Interfaces, called through dynamic dispatch |
| Dependencies | Get no file, network or C access until you grant it | Run with your program's access |
| Cross-compiling | Needs Clang, and an SDK for some targets | Set `GOOS` and `GOARCH`; no other tools unless you use cgo |
| Packages | About 90 in the Blood repository, added with `blood pkg add` | Any module, with `go get` |

</div>

## When to pick Go

Pick Go for anything you have to ship or maintain. It's stable, it builds quickly, it cross-compiles with two environment variables, and its standard library has an HTTP server, TLS and cryptography that has been audited. The garbage collector means you never think about who owns a value, and there's a module for most jobs.

Blood is worth a try if you'd like the compiler to catch the concurrency bugs Go finds at run time, such as a goroutine nobody waits for or two goroutines changing one variable, and to see a function's errors and side effects in its signature. Read [Missing features](missing-features) before you start.

</div>

<div class="pane" data-tab="Concurrency">

## Two calls at once

Both versions run two fetches at once and wait for both. In Go, `errgroup` from `golang.org/x/sync` cancels the context when one call fails, and `Wait` returns the first error. Each fetch has to take that context and watch `ctx.Done()` itself.

<div class="vs">

```go
func fetch(
	ctx context.Context, name string, ms int,
) (string, error) {
	d := time.Duration(ms) * time.Millisecond
	select {
	case <-time.After(d):
		return name, nil
	case <-ctx.Done():
		return "", ctx.Err()
	}
}

func both(ctx context.Context) ([2]string, error) {
	g, ctx := errgroup.WithContext(ctx)
	var got [2]string
	g.Go(func() (err error) {
		got[0], err = fetch(ctx, "users", 30)
		return err
	})
	g.Go(func() (err error) {
		got[1], err = fetch(ctx, "orders", 10)
		return err
	})
	err := g.Wait()
	return got, err
}
```

```blood
pub fn fetch(name: str, ms: i64) -> str
    needs { std.tasks.Tasks }
    fails { std.tasks.Cancelled } {
    std.tasks.sleep(std.time.millis(ms))?
    name.clone()
}

test "both at once" {
    provide { std.tasks.Tasks.Deterministic } {
        let (users, orders) = all {
            fetch("users", 30)?,
            fetch("orders", 10)?,
        }
        assert users == "users" && orders == "orders"
    }
}
```

</div>

`all` is part of Blood. If one arm fails, it cancels the other and waits for it to stop before passing the failure up. A task's cancellation reaches `std.tasks.sleep` without being passed in, so `fetch` takes no context.

## A goroutine left behind

`first` gives up when the context's deadline passes, but the goroutine it started keeps going. When `slow` returns, that goroutine waits to send on `ch` forever, because nobody is left to receive.

<div class="vs">

```go title="go · compiles, test fails"
func slow() string {
	time.Sleep(50 * time.Millisecond)
	return "done"
}

func first(ctx context.Context) (string, error) {
	ch := make(chan string)
	go func() { ch <- slow() }()
	select {
	case s := <-ch:
		return s, nil
	case <-ctx.Done():
		return "", ctx.Err()
	}
}

func TestGiveUp(t *testing.T) {
	synctest.Test(t, func(t *testing.T) {
		ctx, cancel := context.WithTimeout(
			t.Context(), 10*time.Millisecond,
		)
		defer cancel()
		if _, err := first(ctx); err == nil {
			t.Fatal("expected a timeout")
		}
	})
}
```

```blood refused=linear_not_consumed
pub fn slow() -> str
    needs { std.tasks.Tasks }
    fails { std.tasks.Cancelled } {
    std.tasks.sleep(std.time.millis(50))?
    "done"
}

pub fn first() -> str needs { std.tasks.Tasks } {
    scope {
        let t = fork { slow()? }
        "gave up"
    }
}
```

</div>

The Go test fails with `deadlock: main bubble goroutine has exited but blocked goroutines remain`. Without `testing/synctest` it passes, and the goroutine stays around until the program exits. Go 1.27's `goroutineleak` profile can find it in a running program, and the usual fix is `make(chan string, 1)`, so the send never blocks.

In Blood, `fork` returns a [linear](linear-types) handle that has to be joined or cancelled, so the version that walks away from it doesn't compile. What you'd write instead is [`with_timeout`](structured-concurrency#with-timeout), which cancels the work when time runs out and waits for it to stop.

## Two tasks, one variable

Both goroutines add one to `n`. The test usually passes, and `go test -race` fails it with `WARNING: DATA RACE`.

<div class="vs">

```go title="go · passes, fails with -race"
func count() int {
	n := 0
	var wg sync.WaitGroup
	wg.Go(func() { n++ })
	wg.Go(func() { n++ })
	wg.Wait()
	return n
}

func TestCount(t *testing.T) {
	if count() != 2 {
		t.Fatal("lost an update")
	}
}
```

```blood refused=worker_violation
pub fn count() -> u64 needs { std.tasks.Tasks } {
    let n: u64 = 0
    scope {
        let a = fork { n += 1 }
        let b = fork { n += 1 }
        std.tasks.Task.join_ok(move a)
        std.tasks.Task.join_ok(move b)
    }
    n
}
```

</div>

Blood refuses a task that changes a local from outside it. Have each task return its result and add them up after `join`, or keep the count in an `Atomic` or a [`Mutex`](channels-sync#mutex). The race detector only sees races in code your tests run, while the check covers every `fork`.

## Where Go is ahead

A goroutine starts with a few kilobytes of stack, and Go's scheduler is mature enough that a server can hold hundreds of thousands of them, each blocked on its own connection. `select` waits on any mix of channels.

A waiting Blood task holds on to an OS thread, and the pool has [room for 254](std-tasks#std-tasks-Tasks-carrier_limit) on a machine with up to 16 cores. The rest queue until one finishes. For thousands of open connections, you write an event loop with `std.sys.Poll` instead.

</div>

<div class="pane" data-tab="Errors">

## Errors in the signature

A Go function that can fail returns an `error`, which is an interface, so the signature tells you it can fail but not how. To find out whether `load` failed on a bad port, the caller asks with `errors.AsType`, and nothing tells it which types are worth asking about. Blood lists them after `fails`.

<div class="vs">

```go
type BadPortError struct{ Text string }

func (e *BadPortError) Error() string {
	return "bad port: " + e.Text
}

func parse(text string) (uint64, error) {
	n, err := strconv.ParseUint(text, 10, 64)
	if err != nil {
		return 0, &BadPortError{Text: text}
	}
	return n, nil
}

func load(path string) (uint64, error) {
	b, err := os.ReadFile(path)
	if err != nil {
		return 0, fmt.Errorf("load: %w", err)
	}
	return parse(strings.TrimSpace(string(b)))
}

func TestCallerSeesWhichError(t *testing.T) {
	path := filepath.Join(t.TempDir(), "port.txt")
	os.WriteFile(path, []byte("80x\n"), 0o644)
	_, err := load(path)
	bad, ok := errors.AsType[*BadPortError](err)
	if !ok || bad.Text != "80x" {
		t.Fatal(err)
	}
}
```

```blood
pub struct BadPort { text: str }

fn parse(text: str) -> u64 fails { BadPort } {
    try { std.num.parse_u64(text)? } catch {
        _ => fail BadPort { text: text.clone() }
    }
}

pub fn load(path: str) -> u64
    needs { std.sys.Fs }
    fails {
        std.sys.IoError, std.Malformed, BadPort
    } {
    parse(std.sys.Fs.read_text(path)?.trim())?
}

test "the caller sees which error" {
    provide { std.sys.MemFs } {
        std.sys.write_text("port", "80x\n")?
        let bad = try { "${load("port")?}" } catch {
            BadPort { text } => text
            _ => "other"
        }
        assert bad == "80x"
    }
}
```

</div>

`?` does what Go's `if err != nil { return 0, err }` does. Go's `%w` adds context to the message and keeps the original error reachable for `errors.Is`. In Blood, context you want the caller to see goes in a field of your own error type.

## Panics and traps

Go panics on a nil pointer or an index out of range, and a deferred `recover` can stop the panic. Blood's [traps](errors#traps) stop the program, can't be caught, and skip `defer`. Integer overflow is where they differ most: add 10 to a `uint8` holding 250 and Go gives you 4, while Blood stops in every build unless the function says `@overflow(wrap)`.

</div>

<div class="pane" data-tab="Memory">

## Garbage collection

Go frees memory with a garbage collector that runs alongside your program and pauses it only briefly. You never decide who owns a value, and you can keep a pointer for as long as you like. Blood frees each value when its owner goes away, so there's no collector to tune with `GOGC` or `GOMEMLIMIT`, but you have to follow the [ownership rules](ownership), and some code Go accepts won't compile.

## Closing files

Both close the file with `defer`. Go's `f.Close()` returns an error that this code drops, which is common enough that linters such as `errcheck` warn about it. In Blood, the `?` after the deferred close passes a failed close up when the function would otherwise succeed.

<div class="vs">

```go
func writeLine(path, line string) error {
	f, err := os.Create(path)
	if err != nil {
		return err
	}
	defer f.Close()
	_, err = f.WriteString(line)
	return err
}
```

```blood
pub fn write_line(path: str, line: str)
    needs { std.sys.Fs }
    fails { std.sys.IoError } {
    let fd = std.sys.Fs.open(path, .Truncate)?
    defer std.sys.Fs.close(move fd)?
    std.sys.Fs.write_all(fd, line)?
}

test "write a line" {
    provide { std.sys.MemFs } {
        write_line("out.txt", "hello")?
        let text = std.sys.Fs.read_text("out.txt")?
        assert text == "hello"
    }
}
```

</div>

Leave out the `defer` and the Go version still compiles, and the file is closed whenever the garbage collector gets to it. A Blood `std.os.Fd` is a [linear type](linear-types), so leaving out the close is a compile error, `linear_not_consumed`. The same goes for task handles, channels and mutexes.

</div>

<div class="pane" data-tab="Effects and tests">

## Side effects

Go code that should be testable without the disk takes an `fs.FS`, and the test hands it an `fstest.MapFS`. Blood's version lists `std.sys.Fs` in `needs`, and the test provides a file system that lives in memory.

<div class="vs">

```go
func pageSize(fsys fs.FS) uint64 {
	b, err := fs.ReadFile(fsys, "size.txt")
	if err != nil {
		return 25
	}
	t := strings.TrimSpace(string(b))
	n, err := strconv.ParseUint(t, 10, 64)
	if err != nil {
		return 25
	}
	return n
}

func TestPageSize(t *testing.T) {
	fsys := fstest.MapFS{
		"size.txt": {Data: []byte("50\n")},
	}
	if got := pageSize(fsys); got != 50 {
		t.Fatal(got)
	}
}
```

```blood
pub fn page_size() -> u64 needs { std.sys.Fs } {
    let text = std.sys.Fs.read_text("size.txt") ?? ""
    std.num.parse_u64(text.trim()) ?? 25
}

test "read the page size from a file" {
    provide { std.sys.MemFs } {
        std.sys.write_text("size.txt", "50\n")?
        assert page_size() == 50
    }
}
```

</div>

In Go that's a convention. `fs.FS` only reads, and nothing stops `pageSize`, or anything it calls, from calling `os.ReadFile` directly. A Blood function without `needs { std.sys.Fs }` can't reach a file, and neither can anything it calls. The same lists are what [capabilities](capabilities) use to limit a package.

## Time and order in tests

Go's `testing/synctest` runs a test in a bubble with a fake clock that jumps ahead whenever every goroutine in it is waiting, so testing a 10 ms timeout takes no real time. Blood's `std.tasks.SimClock` does the same for tasks. `Tasks.Deterministic` also runs tasks in the same order every time, and prints a seed you can replay when a run fails. Go's scheduler has no mode like that.

</div>

<div class="pane" data-tab="Tools">

## Commands

<div class="cmp go">

| | Blood | Go |
|---|---|---|
| Build | `blood build` | `go build` |
| Test | `blood test` runs the tests your change could affect | `go test` reuses results for packages that didn't change |
| Fuzzing | Property tests with shrinking, and `blood test --fuzz` | `go test -fuzz` |
| Race detection | Mostly while compiling, plus `blood test --tsan` | `go test -race` |
| Formatting | No formatter yet | `gofmt` |
| Linting | `blood lint` | `go vet` |
| Profiling | `blood profile` | `go tool pprof` |
| Editor support | `blood lsp`, with a few [editor extensions](editors) | `gopls`, supported by most editors |
| Cross-compiling | `blood build --target`, which needs Clang | `GOOS=linux GOARCH=arm64 go build` |

</div>

## Speed

Blood's [benchmark repository](https://github.com/anomalyco/blood-benchmarks) times a few programs against Go. Everything here ran on a shared cloud VM with the Blood 0.0.17 compiler, so treat the numbers as rough. The workflow rows also used library code from just after that release.

| | Blood | Go |
|---|---|---|
| Parse a JSON file into a tree | 19 to 30 times faster | `encoding/json` |
| Decode JSON into structs | 6 to 10 times faster | `encoding/json` |
| 10,000 workflows, event loop in Blood and goroutines in Go | 508 ms, 6 MiB | 763 ms, 109 MiB |
| The same 10,000 workflows with Blood tasks | 4,490 ms, 99 MiB | 763 ms, 109 MiB |
| First dev build of a million lines | 37.7 s | 34.2 s |
| Dev build after a one-line edit | 9.5 s | 1.5 s |

The two workflow rows aren't a like-for-like test of tasks against goroutines. Blood's pool had room for 63 waiting tasks in that build, so most of the 10,000 workflows sat in a queue, while Go had nearly all of its goroutines waiting at once. The pool has room for 254 in Blood 0.0.24, and nobody has published a run with that.

In the build rows, `blood build` is the slow part. [`blood check`](incremental) finds the errors in a project that size 65 ms after an edit, measured with Blood 0.0.24.

</div>

<div class="pane" data-tab="Syntax">

## Go to Blood

<div class="cmp-dict">

| Go | Blood |
|---|---|
| `x := 5`, `var x uint64 = 5` | `let x: u64 = 5` |
| `func f(s string) (uint64, error)` | `fn f(s: str) -> u64 fails { E }` |
| `if err != nil { return 0, err }` | `?` |
| `nil` | `.None` |
| `go f()` | `fork { f() }` inside a `scope` |
| `sync.WaitGroup`, `errgroup.Group` | `scope`, `all` |
| `select` with `ctx.Done()` | `race`, `with_timeout` |
| `ctx context.Context` | Nothing: a block's tasks are cancelled with it |
| `make(chan T, n)` | `std.sync.Channel.new(n)` |
| `sync.Mutex` | `Mutex<T>`, which holds the value it guards |
| `switch v := x.(type)` | `match` on an `enum` |
| `defer f.Close()` | `defer std.sys.Fs.close(move fd)?` |
| `fmt.Sprintf("hi %s", name)` | `"hi $name"` |
| `uint64(x)` | `x.to_u64()` |
| `for _, x := range xs` | `for x in xs` |
| `go test`, `go get` | `blood test`, `blood pkg add` |

</div>

</div>

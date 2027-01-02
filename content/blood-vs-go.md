---
title: Blood vs Go
description: Blood's compiler catches some concurrency bugs that Go only finds at run time. Blood is pre-alpha, though, and Go 1 code has kept compiling since 2012.
---

Go and Blood both build a single native binary and have concurrency built into the language. They differ in two big ways:

- How long concurrent work may live. A goroutine runs until it returns, whether or not anyone is waiting for it. A Blood task belongs to the block of code that started it and can't outlive that block.
- Memory. Blood has no garbage collector. Its compiler checks who owns each value instead.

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

Pick Go for anything you have to ship or maintain. Go is stable and builds quickly.

Cross-compiling takes two environment variables. The standard library has an HTTP server and audited TLS and cryptography code. There's a module for most other jobs.

Blood is worth a try if you want a compile error for a task that is never waited for, or for two tasks changing one variable. It also puts a function's errors and side effects in its signature. Check [Missing features](missing-features) for what you'd have to do without.

</div>

<div class="pane" data-tab="Concurrency">

## Two calls at once

In Go you'd use `errgroup` from `golang.org/x/sync`. When one call fails, it cancels the context.

`Wait` returns the first error after both calls are done. Each fetch has to take that context and watch `ctx.Done()` itself.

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

In Blood, `all` is part of the language. If one arm fails, `all` cancels the other and waits for it to stop. Then it passes the failure up.

The Blood `fetch` takes no context, because cancelling a task reaches the `std.tasks.sleep` call inside it without one.

## Goroutine leaks

`first` gives up when the context's deadline passes. The goroutine it started keeps going, though. Once `slow` returns, that goroutine tries to send on `ch`, and since nothing receives from `ch` anymore, it blocks forever.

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

The Go test fails with `deadlock: main bubble goroutine has exited but blocked goroutines remain`. Without `testing/synctest` it passes, and the goroutine stays around until the program exits.

In a running program, Go 1.27's `goroutineleak` profile can find it. The usual fix is `make(chan string, 1)`: with room for one value in the channel, the send never blocks.

The Blood version doesn't compile. `fork` returns a [linear](linear-types) handle, which is a value the compiler makes you use up exactly once. For a task handle that means joining it or cancelling it, and `first` does neither.

For a timeout, use [`with_timeout`](cancellation#with-timeout). It cancels the work when time runs out and waits for it to stop.

## Data races

Both goroutines add one to `n`. The test usually passes. Run it with `go test -race` and it fails with `WARNING: DATA RACE`.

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

A Blood task can't change a local declared outside it. Instead, have each task return its result and add the results up after `join`. You could also keep the count in an `Atomic` or a [`Mutex`](shared-state#mutex).

The compiler checks every `fork` for this, including ones that no test runs. Go's race detector only sees races in code your tests run.

## Where Go is ahead

A goroutine starts with a few kilobytes of stack. Go's scheduler is mature enough that a server can hold hundreds of thousands of goroutines, each one blocked on its own connection. `select` can wait on any mix of channels.

A Blood task that's waiting holds on to an OS thread. On a machine with up to 16 cores, the pool has [room for 254](std-tasks#std-tasks-Tasks-carrier_limit) of them, and the rest queue until one finishes. Blood has [no async runtime](async) to get around this.

You can still write a web server with thousands of open connections, because `http.serve` handles them all on one thread. Go's `net/http` gives each connection its own goroutine, and a slow handler there doesn't hold up the others.

With `http.serve` a slow handler does hold up the others. For protocols other than HTTP, you write the event loop yourself with `std.sys.Poll`.

</div>

<div class="pane" data-tab="Errors">

## Errors in the signature

A Go signature tells you that a function can fail, but not how, because `error` is an interface. The caller of `load` can test for a bad port with `errors.AsType`.

Still, `BadPortError` appears nowhere in the signature. A Blood signature lists each error type after `fails`.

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

`?` does what Go's `if err != nil { return 0, err }` does. Go's `%w` adds context to the message and keeps the original error reachable for `errors.Is`. To add context in Blood, put it in a field of your own error type.

## Panics and traps

Go panics on a nil pointer or an index out of range, and a deferred `recover` can stop the panic. A Blood [trap](errors#traps) stops the program. You can't catch it, and deferred code doesn't run.

Integer overflow is a trap too. Adding 10 to a `uint8` holding 250 gives 4 in Go. In Blood the same sum stops the program in every build, unless the function is marked `@overflow(wrap)`.

</div>

<div class="pane" data-tab="Memory">

## Garbage collection

Go's garbage collector runs alongside your program and pauses it only briefly. In Go you never decide who owns a value, and you can keep a pointer for as long as you like.

Blood frees each value when its owner goes away. There's no collector to tune with `GOGC` or `GOMEMLIMIT`. In exchange, the [ownership rules](ownership) reject some code that Go would accept.

## Closing files

The Go function drops the error that `f.Close()` returns. That mistake is common enough that linters like `errcheck` warn about it. In the Blood version, the `?` after the deferred close passes a failed close up to the caller when the function would otherwise succeed.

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

If you forget the `defer` in Go, the code still compiles and the file stays open until the garbage collector gets to it. Blood refuses to compile it with `linear_not_consumed`.

`std.os.Fd` is a [linear type](linear-types), so every open file has to be closed exactly once. Task handles, channels and mutexes are linear too.

</div>

<div class="pane" data-tab="Effects and tests">

## Side effects

To test Go code without the disk, you write it to take an `fs.FS` and pass in an `fstest.MapFS`. A Blood function doesn't take a parameter for this. It lists `std.sys.Fs` in `needs`, and the test wraps the call in `provide { std.sys.MemFs }` to give it an in-memory file system.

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

In Go, taking an `fs.FS` is only a convention, and the interface has no way to write. `pageSize`, or anything it calls, could still use `os.ReadFile` directly.

A Blood function without `needs { std.sys.Fs }` can't reach a file, even through another function. [Capabilities](capabilities) use the same lists to limit a package.

## Time and order in tests

Go's `testing/synctest` runs a test in a bubble with a fake clock. The clock jumps ahead whenever every goroutine in the bubble is waiting, so a test of a 10 ms timeout takes no real time. `std.tasks.SimClock` does the same for Blood tasks.

With `Tasks.Deterministic`, Blood also runs tasks in the same order every time. When a run fails, it prints a seed you can replay. Go's scheduler has no mode like that.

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
| Editor support | `blood lsp`, with a few [editor extensions](getting-started#editor-support) | `gopls`, supported by most editors |
| Cross-compiling | `blood build --target`, which needs Clang | `GOOS=linux GOARCH=arm64 go build` |

</div>

## Speed

Blood's [benchmark repository](https://github.com/anomalyco/blood-benchmarks) times a few programs against Go. Treat the numbers as rough, because everything ran on a shared cloud VM.

The compiler was Blood 0.0.17. The workflow rows also used library code from just after that release.

| | Blood | Go |
|---|---|---|
| Parse a JSON file into a tree | 19 to 30 times faster | `encoding/json` |
| Decode JSON into structs | 6 to 10 times faster | `encoding/json` |
| 10,000 workflows, event loop in Blood and goroutines in Go | 508 ms, 6 MiB | 763 ms, 109 MiB |
| The same 10,000 workflows with Blood tasks | 4,490 ms, 99 MiB | 763 ms, 109 MiB |
| First dev build of a million lines | 37.7 s | 34.2 s |
| Dev build after a one-line edit | 9.5 s | 1.5 s |

The two workflow rows don't compare tasks and goroutines fairly. In that build, Blood's pool had room for 63 waiting tasks, so most of the 10,000 workflows sat in a queue. Go had nearly all of its goroutines waiting at once.

In Blood 0.0.24 the pool has room for 254, and nobody has published a run with that yet.

The build rows time `blood build`. If you only want the errors, [`blood check`](incremental) takes 65 ms after an edit in a project that size (measured with Blood 0.0.24).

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

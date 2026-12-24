# fasttp

An HTTPS server and a small web framework written in [Blood](https://github.com/anomalyco/blood),
built to find out how fast the language can go.

On one CPU core, an application written with fasttp's framework serves 1.5 to 2.7 times as many HTTPS
requests per second as the same application on Rust's [axum](https://github.com/tokio-rs/axum).

> **Do not use this in production.** The TLS code is Blood's own pre-alpha `tls` package plus a
> hand-written AES-GCM routine in C. Nobody has audited either.

## Numbers

HTTPS requests per second on one core (two threads) of a desktop CPU at about 4 GHz. Each number
is the median of three rounds with 128 connections (4,000 for the new-connections test). Higher is better.

**Framework:** the same 20-route application, with an API key check, request IDs and JSON.

| | axum | fasttp, io_uring | fasttp, AF_XDP |
|---|---:|---:|---:|
| Plain text | 275,210 | **422,649** (1.5x) | 602,898 (2.2x) |
| Small JSON | 217,420 | **355,828** (1.6x) | 500,700 (2.3x) |
| Large JSON list | 115,517 | **190,846** (1.7x) | 222,934 (1.9x) |
| POST, JSON both ways | 167,334 | **297,421** (1.8x) | 389,187 (2.3x) |
| Small JSON, 16 pipelined | 548,240 | **1,457,752** (2.7x) | 1,427,152 (2.6x) |

**Bare server:** a 13-byte "Hello, World!" against [Hyper](https://github.com/hyperium/hyper), the
library axum runs on.

| | Hyper | fasttp, io_uring | fasttp, AF_XDP |
|---|---:|---:|---:|
| One request at a time | 331,858 | **471,870** (1.4x) | 659,594 (2.0x) |
| 16 pipelined | 1,785,040 | **3,400,664** (1.9x) | 3,491,864 (2.0x) |
| New connections | 9,278 | **9,424** (1.0x) | 6,468 (0.7x) |

Opening new connections is a tie on io_uring, and a loss for the AF_XDP engine.

The **io_uring** column is the like-for-like comparison: like axum and Hyper, it uses the kernel's
TCP. The **AF_XDP** column is an experiment that bypasses the kernel with its own TCP stack.

### How the race is kept fair

- Before racing, 28 requests are sent to each framework server, and the race is refused unless the
  answers match. For five error cases only the status code is compared.
- Every server gets the same core, certificate, cipher (TLS 1.3, AES-128-GCM) and virtual cable.
- The Rust servers are tuned: one single-threaded runtime per CPU thread, no shared state, mimalloc,
  fat LTO and native CPU instructions.

### What the numbers do not show

- axum's handlers are async and can wait for a database. **fasttp's handlers cannot wait for
  anything**, so it only suits applications that answer from memory.
- The load generator runs on the same machine, over a virtual cable. A real network will give
  different numbers.
- A crash in a handler stops the whole server process.

Full output, with latencies: [webrace.txt](bench/results/webrace.txt) and
[race.txt](bench/results/race.txt).

## Try it

You need Linux on x86-64, a C compiler, OpenSSL and Blood 0.0.19.

```sh
git clone https://github.com/PhrolovaMoe/fasttp
cd fasttp
blood test
sh bench/certs.sh       # makes a self-signed certificate for localhost
blood build hello.main --lto thin --opt 3 -o hello
./hello 8443 bench/certs/cert.pem bench/certs/key.pem
```

Then, in another terminal:

```sh
curl -k https://localhost:8443/
curl -k https://localhost:8443/notes -H 'content-type: application/json' -d '{"title":"hi","stars":5}'
curl -k https://localhost:8443/notes/0
```

## Writing an application

**Quick start:** copy the example, rename it, and run it.

```sh
cp -r examples/hello examples/myapp
sed -i 's/hello/myapp/g' examples/myapp/*.blood
sed -i 's|"examples/hello"|"examples/hello", "examples/myapp"|' workspace.blood
blood build myapp.main --lto thin --opt 3 -o myapp
./myapp 8443 bench/certs/cert.pem bench/certs/key.pem
```

**With an agent:** open it in this folder and say what you want, for example:

> Read README.md, AGENTS.md and web/router.blood, then turn examples/hello into a URL shortener in
> examples/shortener. Run `blood check` and `blood test` when you are done.

A handler is an ordinary function. State belongs to one thread, so it needs no locks.

```
fn show(mut app: State, req: web.Req, mut res: web.Res) -> Result<(), web.Fault> { try {
    let id = req.param_u64("id")?
    if id >= app.notes.len() { fail web.fault(404, "no such note") }
    res.json(app.notes[id])
} }

fn routes() -> web.Router<State> {
    let r = web.Router.new<State>(State { notes: [] })
    r.get("/notes/{id}", show)
    r.post("/notes", add)
    r
}
```

The router also has wildcards, nested routes, middleware, query parsing and typed JSON bodies. It
answers 404, 405 and `HEAD` by itself. [examples/hello](examples/hello/main.blood) is the complete
program.

One process uses one thread. To use more, start several processes on the same port. Each has its own
state.

## Running the races

You also need Rust, Python 3, `h2load` (from nghttp2), `ethtool`, `iproute2` and at least four CPU
threads. The races need root to build a virtual network. It is private to the test, so your real
network card is not touched. They put the server on CPU threads 0 and 1, so check with `lscpu -e` that
those two share a core on your machine.

```sh
sh bench/build.sh
sudo unshare -nm --fork --kill-child python3 bench/webrace.py                                 # against axum
sudo unshare -nm --fork --kill-child python3 bypass/race.py --servers xdp,uring,hyper        # against Hyper
```

## How it works

- **Requests are parsed as offsets** into the receive buffer, not as copies, and the framework
  reuses its response buffers.
- **Each thread shares nothing.** It has its own `io_uring`, connections and application state.
- **The AF_XDP engine encrypts in batches.** It seals records from several connections together,
  using wide AES instructions where the CPU has them.

[DESIGN.md](DESIGN.md) has the map of the code, the reasons behind it and how to test a change.

## License

[MIT](LICENSE). `vendor/tls` is a modified copy of Blood's `tls` package, also MIT, with
[its own license](vendor/tls/LICENSE) and [a list of changes](vendor/tls/FORK.md).

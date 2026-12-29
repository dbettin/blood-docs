---
title: bloody_mcp.stdio
description: MCP over stdin and stdout, for servers run by a client and clients that run a server as a child process. 7 public items.
---

<!-- untrusted -->

MCP over stdin and stdout, for servers run by a client and clients that run a server as a child process.

<!-- /untrusted -->

```sh
blood pkg add github:dbettin/bloody-mcp --rev 13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f --path pkg/bloody_mcp/stdio --name bloody_mcp.stdio
```

## API

Generated with `blood map` and `blood show` from blood 0.0.26. Parameters borrow unless the signature says `mut` or `move`.

<div class="ref-start"></div>

## Structs

<div class="ref-item" id="bloody_mcp-stdio-ChildProcess"><a class="ref-name" href="#bloody_mcp-stdio-ChildProcess">bloody_mcp.stdio.ChildProcess</a><a class="ref-of" href="#of-bloody_mcp-stdio-ChildProcess">2 methods</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/stdio/client.blood#L5" target="_blank" rel="noopener" title="bloody_mcp.stdio.ChildProcess on GitHub">pkg/bloody_mcp/stdio/client.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub linear struct bloody_mcp.stdio.ChildProcess
```

A server running as a child process, spoken to over its stdin and stdout, one message per
line. The server's stderr goes to this process's stderr.



<!-- /untrusted -->

<div class="ref-members" id="of-bloody_mcp-stdio-ChildProcess">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="bloody_mcp-stdio-ChildProcess-close" data-of="bloody_mcp.stdio.ChildProcess"><a class="ref-name" href="#bloody_mcp-stdio-ChildProcess-close">bloody_mcp.stdio.ChildProcess.close</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/stdio/client.blood#L25" target="_blank" rel="noopener" title="bloody_mcp.stdio.ChildProcess.close on GitHub">pkg/bloody_mcp/stdio/client.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.stdio.ChildProcess.close(move p: ChildProcess, grace: std.time.Duration = std.time.seconds(2)) needs { std.sys.Process } fails { std.sys.IoError }
```

Closes the server's stdin, which asks it to exit, and waits up to `grace` for it before
killing it.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-stdio-ChildProcess-spawn" data-of="bloody_mcp.stdio.ChildProcess"><a class="ref-name" href="#bloody_mcp-stdio-ChildProcess-spawn">bloody_mcp.stdio.ChildProcess.spawn</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/stdio/client.blood#L12" target="_blank" rel="noopener" title="bloody_mcp.stdio.ChildProcess.spawn on GitHub">pkg/bloody_mcp/stdio/client.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.stdio.ChildProcess.spawn(cmd: std.sys.Command) -> ChildProcess needs { std.sys.Process } fails { std.sys.IoError }
```

Starts `cmd` as an MCP server.



<!-- /untrusted -->

</div>


## Functions

<div class="ref-item" id="bloody_mcp-stdio-serve"><a class="ref-name" href="#bloody_mcp-stdio-serve">bloody_mcp.stdio.serve</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/stdio/server.blood#L21" target="_blank" rel="noopener" title="bloody_mcp.stdio.serve on GitHub">pkg/bloody_mcp/stdio/server.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.stdio.serve() needs { bloody_mcp.Handler, std.sys.Stdio, std.tasks.Tasks } fails { std.sys.IoError }
```

Serves `Handler` over stdio: one JSON-RPC message per line on stdin, one message per line
on stdout. Returns when stdin closes and every request has been answered. Log to stderr;
stdout carries only MCP messages.

Requests run at once, up to `WORKERS`, so answers can come out of order. A tool's
progress is written while it runs, ahead of its result. `notifications/cancelled` cancels the
request it names: `Context.cancelled` turns true and no result is sent. It also closes a
`subscriptions/listen` stream, which otherwise hears about every change a tool reports or
`Handler.watch` announces.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-stdio-with_client"><a class="ref-name" href="#bloody_mcp-stdio-with_client">bloody_mcp.stdio.with_client</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/stdio/client.blood#L65" target="_blank" rel="noopener" title="bloody_mcp.stdio.with_client on GitHub">pkg/bloody_mcp/stdio/client.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.stdio.with_client<R>(cmd: std.sys.Command, info: bloody_mcp.Implementation, body: (mut bloody_mcp.Client<ChildProcess>) -> R fails E) -> R needs { std.sys.Process } fails { E, std.sys.IoError }
```

Starts `cmd` as an MCP server, runs `body` with a client for it that identifies itself as
`info`, then shuts the server down, whether `body` succeeded or failed.



<!-- /untrusted -->


## Constants

<div class="ref-item" id="bloody_mcp-stdio-MAX_LINE_BYTES"><a class="ref-name" href="#bloody_mcp-stdio-MAX_LINE_BYTES">bloody_mcp.stdio.MAX_LINE_BYTES</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/stdio/server.blood#L7" target="_blank" rel="noopener" title="bloody_mcp.stdio.MAX_LINE_BYTES on GitHub">pkg/bloody_mcp/stdio/server.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub const bloody_mcp.stdio.MAX_LINE_BYTES: u64
```

The longest line either side of a stdio connection accepts, 16 MiB. A longer one ends the
connection with an `Invalid` I/O error.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-stdio-WORKERS"><a class="ref-name" href="#bloody_mcp-stdio-WORKERS">bloody_mcp.stdio.WORKERS</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/stdio/server.blood#L10" target="_blank" rel="noopener" title="bloody_mcp.stdio.WORKERS on GitHub">pkg/bloody_mcp/stdio/server.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub const bloody_mcp.stdio.WORKERS: u64
```

How many requests `serve` runs at once. Later ones wait for a free worker.



<!-- /untrusted -->


## Trait implementations

<p class="ref-impls"><code id="bloody_mcp-stdio-bloody_mcp_Transport_for_ChildProcess">bloody_mcp.Transport for bloody_mcp.stdio.ChildProcess</code></p>


## Files

| File | Items |
|---|---|
| [pkg/bloody_mcp/stdio/client.blood](https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/stdio/client.blood) | 4 |
| [pkg/bloody_mcp/stdio/server.blood](https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/stdio/server.blood) | 3 |

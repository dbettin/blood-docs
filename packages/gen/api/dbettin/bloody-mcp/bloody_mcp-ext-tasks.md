---
title: bloody_mcp.ext.tasks
description: The tasks extension (unofficial, from a draft SEP that may change). A tool call returns at once and the client polls for its result. 19 public items.
---

<!-- untrusted -->

The tasks extension (unofficial, from a draft SEP that may change). A tool call returns at once and the client polls for its result.

<!-- /untrusted -->

```sh
blood pkg add github:dbettin/bloody-mcp --rev 680cad14304242cf0f7d1fac5a85b4777723e123 --path pkg/bloody_mcp/ext/tasks --name bloody_mcp.ext.tasks
```

## API

Generated with `blood map` and `blood show` from blood 0.0.27. Parameters borrow unless the signature says `mut` or `move`.

<div class="ref-start"></div>

## Structs

<div class="ref-item" id="bloody_mcp-ext-tasks-Job"><a class="ref-name" href="#bloody_mcp-ext-tasks-Job">bloody_mcp.ext.tasks.Job</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/ext/tasks/tasks.blood#L36" target="_blank" rel="noopener" title="bloody_mcp.ext.tasks.Job on GitHub">pkg/bloody_mcp/ext/tasks/tasks.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct bloody_mcp.ext.tasks.Job { task_id: str, kind: str, input: str }
```

Work for a `Work` layer: the task, the kind of work and its input, as the tool
handler gave them to `start`.

- `input: str`: JSON text, such as the tool's arguments.



<!-- /untrusted -->


## Enums

<div class="ref-item" id="bloody_mcp-ext-tasks-Status"><a class="ref-name" href="#bloody_mcp-ext-tasks-Status">bloody_mcp.ext.tasks.Status</a><a class="ref-of" href="#of-bloody_mcp-ext-tasks-Status">2 methods</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/ext/tasks/tasks.blood#L11" target="_blank" rel="noopener" title="bloody_mcp.ext.tasks.Status on GitHub">pkg/bloody_mcp/ext/tasks/tasks.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub enum bloody_mcp.ext.tasks.Status { Working, InputRequired, Completed, Failed, Cancelled }
```

Where a task stands. `Completed`, `Failed` and `Cancelled` are final.



<!-- /untrusted -->

<div class="ref-members" id="of-bloody_mcp-ext-tasks-Status">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="bloody_mcp-ext-tasks-Status-is_final" data-of="bloody_mcp.ext.tasks.Status"><a class="ref-name" href="#bloody_mcp-ext-tasks-Status-is_final">bloody_mcp.ext.tasks.Status.is_final</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/ext/tasks/tasks.blood#L29" target="_blank" rel="noopener" title="bloody_mcp.ext.tasks.Status.is_final on GitHub">pkg/bloody_mcp/ext/tasks/tasks.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.ext.tasks.Status.is_final(s: Status) -> bool
```



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-tasks-Status-to_str" data-of="bloody_mcp.ext.tasks.Status"><a class="ref-name" href="#bloody_mcp-ext-tasks-Status-to_str">bloody_mcp.ext.tasks.Status.to_str</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/ext/tasks/tasks.blood#L19" target="_blank" rel="noopener" title="bloody_mcp.ext.tasks.Status.to_str on GitHub">pkg/bloody_mcp/ext/tasks/tasks.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.ext.tasks.Status.to_str(s: Status) -> str
```



<!-- /untrusted -->

</div>


## Services

<div class="ref-item" id="bloody_mcp-ext-tasks-Store"><a class="ref-name" href="#bloody_mcp-ext-tasks-Store">bloody_mcp.ext.tasks.Store</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/ext/tasks/tasks.blood#L50" target="_blank" rel="noopener" title="bloody_mcp.ext.tasks.Store on GitHub">pkg/bloody_mcp/ext/tasks/tasks.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub shareable service bloody_mcp.ext.tasks.Store
```

Keeps tasks, and the jobs not yet picked up, for the server's lifetime.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-tasks-Work"><a class="ref-name" href="#bloody_mcp-ext-tasks-Work">bloody_mcp.ext.tasks.Work</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/ext/tasks/tasks.blood#L45" target="_blank" rel="noopener" title="bloody_mcp.ext.tasks.Work on GitHub">pkg/bloody_mcp/ext/tasks/tasks.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub shareable service bloody_mcp.ext.tasks.Work
```

Runs a task's work on a worker thread, reporting through `status`, `input`,
`complete` and `error`. A layer for it may only use `shareable` services.



<!-- /untrusted -->


## Layers

<div class="ref-item" id="bloody_mcp-ext-tasks-Store-Memory"><a class="ref-name" href="#bloody_mcp-ext-tasks-Store-Memory">bloody_mcp.ext.tasks.Store.Memory</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/ext/tasks/tasks.blood#L106" target="_blank" rel="noopener" title="bloody_mcp.ext.tasks.Store.Memory on GitHub">pkg/bloody_mcp/ext/tasks/tasks.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub layer bloody_mcp.ext.tasks.Store.Memory(ttl: Option<std.time.Duration>, poll_interval: std.time.Duration): Store needs { std.sys.Clock, std.sys.Random }
```

Tasks in memory. A task is dropped `ttl` after it was created; `.None` keeps it until the
process ends. Clients are told to poll every `poll_interval`.



<!-- /untrusted -->


## Functions

<div class="ref-item" id="bloody_mcp-ext-tasks-complete"><a class="ref-name" href="#bloody_mcp-ext-tasks-complete">bloody_mcp.ext.tasks.complete</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/ext/tasks/tasks.blood#L526" target="_blank" rel="noopener" title="bloody_mcp.ext.tasks.complete on GitHub">pkg/bloody_mcp/ext/tasks/tasks.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.ext.tasks.complete(task_id: str, result: bloody_mcp.Tool.Result) needs { Store }
```

Finishes the task with `result`, what the tool call would have returned.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-tasks-error"><a class="ref-name" href="#bloody_mcp-ext-tasks-error">bloody_mcp.ext.tasks.error</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/ext/tasks/tasks.blood#L533" target="_blank" rel="noopener" title="bloody_mcp.ext.tasks.error on GitHub">pkg/bloody_mcp/ext/tasks/tasks.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.ext.tasks.error(task_id: str, error: jsonrpc.RpcError) needs { Store }
```

Fails the task with `error`, as if the tool call had failed with it.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-tasks-input"><a class="ref-name" href="#bloody_mcp-ext-tasks-input">bloody_mcp.ext.tasks.input</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/ext/tasks/tasks.blood#L511" target="_blank" rel="noopener" title="bloody_mcp.ext.tasks.input on GitHub">pkg/bloody_mcp/ext/tasks/tasks.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.ext.tasks.input(task_id: str, requests: Vec<(str, bloody_mcp.InputRequest)>) -> Option<str> needs { Store, std.sys.Clock }
```

Asks the client for input and waits for every answer, as a JSON object keyed like
`requests`. `.None` when the task ended first or the request isn't allowed, which also fails
the task.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-tasks-request"><a class="ref-name" href="#bloody_mcp-ext-tasks-request">bloody_mcp.ext.tasks.request</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/ext/tasks/tasks.blood#L409" target="_blank" rel="noopener" title="bloody_mcp.ext.tasks.request on GitHub">pkg/bloody_mcp/ext/tasks/tasks.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.ext.tasks.request(method: str, params: str, ctx: bloody_mcp.Context) -> Option<str> needs { Store } fails { jsonrpc.RpcError }
```

Answers `tasks/get`, `tasks/update` and `tasks/cancel`; `.None` for any other method. Call it
from `bloody_mcp.Handler.extension_request`.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-tasks-run_workers"><a class="ref-name" href="#bloody_mcp-ext-tasks-run_workers">bloody_mcp.ext.tasks.run_workers</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/ext/tasks/tasks.blood#L465" target="_blank" rel="noopener" title="bloody_mcp.ext.tasks.run_workers on GitHub">pkg/bloody_mcp/ext/tasks/tasks.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.ext.tasks.run_workers(workers: u64) needs { Store, Work, std.tasks.Tasks, std.sys.Clock }
```

Runs queued jobs through `Work` on `workers` threads until the store closes. Fork it
next to the server, and close the store when the server stops:

    scope {
        let workers = fork { bloody_mcp.ext.tasks.run_workers(8) }
        defer { bloody_mcp.ext.tasks.Store.close(); workers.join_ok() }
        bloody_mcp.http.serve(port)?
    }



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-tasks-sleep"><a class="ref-name" href="#bloody_mcp-ext-tasks-sleep">bloody_mcp.ext.tasks.sleep</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/ext/tasks/tasks.blood#L497" target="_blank" rel="noopener" title="bloody_mcp.ext.tasks.sleep on GitHub">pkg/bloody_mcp/ext/tasks/tasks.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.ext.tasks.sleep(task_id: str, d: std.time.Duration) -> bool needs { Store, std.sys.Clock }
```

Sleeps for `d`, waking early when the task is cancelled. `false` when it was.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-tasks-start"><a class="ref-name" href="#bloody_mcp-ext-tasks-start">bloody_mcp.ext.tasks.start</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/ext/tasks/tasks.blood#L400" target="_blank" rel="noopener" title="bloody_mcp.ext.tasks.start on GitHub">pkg/bloody_mcp/ext/tasks/tasks.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.ext.tasks.start(mut ctx: bloody_mcp.Context, kind: str, input: str) -> bloody_mcp.Tool.Result needs { Store } fails { jsonrpc.RpcError }
```

Answers the request with a new task that runs `kind` with `input` (JSON text) on a worker.
Fails with Missing required client capability when the client didn't declare the tasks
extension. Return its result from `call_tool`; the task handle replaces it.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-tasks-status"><a class="ref-name" href="#bloody_mcp-ext-tasks-status">bloody_mcp.ext.tasks.status</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/ext/tasks/tasks.blood#L492" target="_blank" rel="noopener" title="bloody_mcp.ext.tasks.status on GitHub">pkg/bloody_mcp/ext/tasks/tasks.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.ext.tasks.status(task_id: str, message: str) needs { Store }
```

Sets the task's status message.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-tasks-wanted"><a class="ref-name" href="#bloody_mcp-ext-tasks-wanted">bloody_mcp.ext.tasks.wanted</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/ext/tasks/tasks.blood#L393" target="_blank" rel="noopener" title="bloody_mcp.ext.tasks.wanted on GitHub">pkg/bloody_mcp/ext/tasks/tasks.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.ext.tasks.wanted(ctx: bloody_mcp.Context) -> bool
```

Whether the request lets the server answer with a task.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-tasks-work"><a class="ref-name" href="#bloody_mcp-ext-tasks-work">bloody_mcp.ext.tasks.work</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/ext/tasks/tasks.blood#L477" target="_blank" rel="noopener" title="bloody_mcp.ext.tasks.work on GitHub">pkg/bloody_mcp/ext/tasks/tasks.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.ext.tasks.work() needs { Store, Work, std.sys.Clock }
```

Runs queued jobs until the store closes.



<!-- /untrusted -->


## Constants

<div class="ref-item" id="bloody_mcp-ext-tasks-EXTENSION"><a class="ref-name" href="#bloody_mcp-ext-tasks-EXTENSION">bloody_mcp.ext.tasks.EXTENSION</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/ext/tasks/tasks.blood#L7" target="_blank" rel="noopener" title="bloody_mcp.ext.tasks.EXTENSION on GitHub">pkg/bloody_mcp/ext/tasks/tasks.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub const bloody_mcp.ext.tasks.EXTENSION: str
```

The tasks extension's identifier.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-tasks-MAX_PER_OWNER"><a class="ref-name" href="#bloody_mcp-ext-tasks-MAX_PER_OWNER">bloody_mcp.ext.tasks.MAX_PER_OWNER</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/ext/tasks/tasks.blood#L102" target="_blank" rel="noopener" title="bloody_mcp.ext.tasks.MAX_PER_OWNER on GitHub">pkg/bloody_mcp/ext/tasks/tasks.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub const bloody_mcp.ext.tasks.MAX_PER_OWNER: u64
```

How many tasks `Store.Memory` keeps for one owner. Past it, a new task replaces the owner's
oldest finished one, and is refused while all of them are still running.



<!-- /untrusted -->


## Trait implementations

<p class="ref-impls"><code id="bloody_mcp-ext-tasks-Eq_for_Job">Eq for bloody_mcp.ext.tasks.Job</code> <code id="bloody_mcp-ext-tasks-Eq_for_Status">Eq for bloody_mcp.ext.tasks.Status</code> <code id="bloody_mcp-ext-tasks-Show_for_Job">Show for bloody_mcp.ext.tasks.Job</code> <code id="bloody_mcp-ext-tasks-Show_for_Status">Show for bloody_mcp.ext.tasks.Status</code></p>


## Files

| File | Items |
|---|---|
| [pkg/bloody_mcp/ext/tasks/tasks.blood](https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/ext/tasks/tasks.blood) | 19 |

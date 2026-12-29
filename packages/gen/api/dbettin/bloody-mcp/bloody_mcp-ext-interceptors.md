---
title: bloody_mcp.ext.interceptors
description: Preview support for the interceptors extension (SEP-2624, `io.modelcontextprotocol/interceptors`): validators, mutators and sinks that an interceptor server offers through `interceptors/list` and `interceptor/invoke`, and the chain an invoker runs them in. The extension is a draft that may still change; add this package only to opt in. 39 public items.
---

<!-- untrusted -->

Preview support for the interceptors extension (SEP-2624, `io.modelcontextprotocol/interceptors`): validators, mutators and sinks that an interceptor server offers through `interceptors/list` and `interceptor/invoke`, and the chain an invoker runs them in. The extension is a draft that may still change; add this package only to opt in.

<!-- /untrusted -->

```sh
blood pkg add github:dbettin/bloody-mcp --rev 158002921d22256866fa7e83e1b4c9e9d4b9e457 --path pkg/bloody_mcp/ext/interceptors --name bloody_mcp.ext.interceptors
```

## API

Generated with `blood map` and `blood show` from blood 0.0.26. Parameters borrow unless the signature says `mut` or `move`.

<div class="ref-start"></div>

## Structs

<div class="ref-item" id="bloody_mcp-ext-interceptors-Call"><a class="ref-name" href="#bloody_mcp-ext-interceptors-Call">bloody_mcp.ext.interceptors.Call</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/158002921d22256866fa7e83e1b4c9e9d4b9e457/pkg/bloody_mcp/ext/interceptors/interceptors.blood#L400" target="_blank" rel="noopener" title="bloody_mcp.ext.interceptors.Call on GitHub">pkg/bloody_mcp/ext/interceptors/interceptors.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct bloody_mcp.ext.interceptors.Call { server: u64, interceptor: str, params: str }
```

One `interceptor/invoke` the invoker sends to server `server`.

- `params: str`: The `interceptor/invoke` params as JSON text.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-interceptors-Chain"><a class="ref-name" href="#bloody_mcp-ext-interceptors-Chain">bloody_mcp.ext.interceptors.Chain</a><a class="ref-of" href="#of-bloody_mcp-ext-interceptors-Chain">2 methods</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/158002921d22256866fa7e83e1b4c9e9d4b9e457/pkg/bloody_mcp/ext/interceptors/interceptors.blood#L349" target="_blank" rel="noopener" title="bloody_mcp.ext.interceptors.Chain on GitHub">pkg/bloody_mcp/ext/interceptors/interceptors.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct bloody_mcp.ext.interceptors.Chain
```

The interceptors an invoker applies, with their overrides checked.



<!-- /untrusted -->

<div class="ref-members" id="of-bloody_mcp-ext-interceptors-Chain">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="bloody_mcp-ext-interceptors-Chain-new" data-of="bloody_mcp.ext.interceptors.Chain"><a class="ref-name" href="#bloody_mcp-ext-interceptors-Chain-new">bloody_mcp.ext.interceptors.Chain.new</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/158002921d22256866fa7e83e1b4c9e9d4b9e457/pkg/bloody_mcp/ext/interceptors/interceptors.blood#L361" target="_blank" rel="noopener" title="bloody_mcp.ext.interceptors.Chain.new on GitHub">pkg/bloody_mcp/ext/interceptors/interceptors.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.ext.interceptors.Chain.new(entries: Vec<Entry>) -> Chain fails { Chain.Error }
```

A chain of `entries`, refusing sinks in audit mode (declared or overridden) and hook
overrides that reach events or phases the interceptor doesn't declare.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-interceptors-Chain-start" data-of="bloody_mcp.ext.interceptors.Chain"><a class="ref-name" href="#bloody_mcp-ext-interceptors-Chain-start">bloody_mcp.ext.interceptors.Chain.start</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/158002921d22256866fa7e83e1b4c9e9d4b9e457/pkg/bloody_mcp/ext/interceptors/interceptors.blood#L434" target="_blank" rel="noopener" title="bloody_mcp.ext.interceptors.Chain.start on GitHub">pkg/bloody_mcp/ext/interceptors/interceptors.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.ext.interceptors.Chain.start(c: Chain, event: str, phase: Phase, direction: Direction, payload: str, context: str = "") -> Run
```

Starts running the chain for `event` in `phase` on `payload` (JSON text). `context` is the
invocation context as a JSON object, or empty.



<!-- /untrusted -->

</div>

<div class="ref-item" id="bloody_mcp-ext-interceptors-Chain-Error"><a class="ref-name" href="#bloody_mcp-ext-interceptors-Chain-Error">bloody_mcp.ext.interceptors.Chain.Error</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/158002921d22256866fa7e83e1b4c9e9d4b9e457/pkg/bloody_mcp/ext/interceptors/interceptors.blood#L355" target="_blank" rel="noopener" title="bloody_mcp.ext.interceptors.Chain.Error on GitHub">pkg/bloody_mcp/ext/interceptors/interceptors.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct bloody_mcp.ext.interceptors.Chain.Error { message: str }
```

Why a chain can't be built.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-interceptors-Compat"><a class="ref-name" href="#bloody_mcp-ext-interceptors-Compat">bloody_mcp.ext.interceptors.Compat</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/158002921d22256866fa7e83e1b4c9e9d4b9e457/pkg/bloody_mcp/ext/interceptors/interceptors.blood#L56" target="_blank" rel="noopener" title="bloody_mcp.ext.interceptors.Compat on GitHub">pkg/bloody_mcp/ext/interceptors/interceptors.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct bloody_mcp.ext.interceptors.Compat { min_protocol: str, max_protocol: std.Option<str> }
```

The protocol versions an interceptor works with.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-interceptors-Entry"><a class="ref-name" href="#bloody_mcp-ext-interceptors-Entry">bloody_mcp.ext.interceptors.Entry</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/158002921d22256866fa7e83e1b4c9e9d4b9e457/pkg/bloody_mcp/ext/interceptors/interceptors.blood#L340" target="_blank" rel="noopener" title="bloody_mcp.ext.interceptors.Entry on GitHub">pkg/bloody_mcp/ext/interceptors/interceptors.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct bloody_mcp.ext.interceptors.Entry { server: u64, interceptor: Interceptor, overrides: Override }
```

One interceptor the invoker applies: which server offered it, its descriptor, and the
invoker's overrides.

- `server: u64`: The invoker's own number for the server that listed this interceptor.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-interceptors-Hook"><a class="ref-name" href="#bloody_mcp-ext-interceptors-Hook">bloody_mcp.ext.interceptors.Hook</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/158002921d22256866fa7e83e1b4c9e9d4b9e457/pkg/bloody_mcp/ext/interceptors/interceptors.blood#L48" target="_blank" rel="noopener" title="bloody_mcp.ext.interceptors.Hook on GitHub">pkg/bloody_mcp/ext/interceptors/interceptors.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct bloody_mcp.ext.interceptors.Hook { events: std.Vec<str>, phase: Phase }
```

The lifecycle events (such as `tools/call`, `*` or `resources/*`) and the phase an
interceptor runs on.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-interceptors-Interceptor"><a class="ref-name" href="#bloody_mcp-ext-interceptors-Interceptor">bloody_mcp.ext.interceptors.Interceptor</a><a class="ref-of" href="#of-bloody_mcp-ext-interceptors-Interceptor">1 method</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/158002921d22256866fa7e83e1b4c9e9d4b9e457/pkg/bloody_mcp/ext/interceptors/interceptors.blood#L65" target="_blank" rel="noopener" title="bloody_mcp.ext.interceptors.Interceptor on GitHub">pkg/bloody_mcp/ext/interceptors/interceptors.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct bloody_mcp.ext.interceptors.Interceptor { name: str, version: std.Option<str>, description: std.Option<str>, kind: Kind, hooks: std.Vec<Hook>, mode: std.Option<Mode>, fail_open: std.Option<bool>, priority_hint: str, compat: std.Option<Compat>, config_schema: str }
```

An interceptor, as `interceptors/list` describes it.

- `priority_hint: str`: A number for both phases, or `{"request":n,"response":n}`, as JSON text; empty for 0.
- `config_schema: str`: JSON Schema of the `config` an invocation may pass; empty means none.



<!-- /untrusted -->

<div class="ref-members" id="of-bloody_mcp-ext-interceptors-Interceptor">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="bloody_mcp-ext-interceptors-Interceptor-new" data-of="bloody_mcp.ext.interceptors.Interceptor"><a class="ref-name" href="#bloody_mcp-ext-interceptors-Interceptor-new">bloody_mcp.ext.interceptors.Interceptor.new</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/158002921d22256866fa7e83e1b4c9e9d4b9e457/pkg/bloody_mcp/ext/interceptors/interceptors.blood#L89" target="_blank" rel="noopener" title="bloody_mcp.ext.interceptors.Interceptor.new on GitHub">pkg/bloody_mcp/ext/interceptors/interceptors.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.ext.interceptors.Interceptor.new(name: str, kind: Kind, events: Vec<str>, phase: Phase) -> Interceptor
```

An interceptor named `name` of `kind` on `events` in `phase`.



<!-- /untrusted -->

</div>

<div class="ref-item" id="bloody_mcp-ext-interceptors-Interceptor-Page"><a class="ref-name" href="#bloody_mcp-ext-interceptors-Interceptor-Page">bloody_mcp.ext.interceptors.Interceptor.Page</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/158002921d22256866fa7e83e1b4c9e9d4b9e457/pkg/bloody_mcp/ext/interceptors/interceptors.blood#L125" target="_blank" rel="noopener" title="bloody_mcp.ext.interceptors.Interceptor.Page on GitHub">pkg/bloody_mcp/ext/interceptors/interceptors.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct bloody_mcp.ext.interceptors.Interceptor.Page { interceptors: std.Vec<bloody_mcp.ext.interceptors.Interceptor> }
```

The result of `interceptors/list`.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-interceptors-InvokeParams"><a class="ref-name" href="#bloody_mcp-ext-interceptors-InvokeParams">bloody_mcp.ext.interceptors.InvokeParams</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/158002921d22256866fa7e83e1b4c9e9d4b9e457/pkg/bloody_mcp/ext/interceptors/interceptors.blood#L132" target="_blank" rel="noopener" title="bloody_mcp.ext.interceptors.InvokeParams on GitHub">pkg/bloody_mcp/ext/interceptors/interceptors.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct bloody_mcp.ext.interceptors.InvokeParams { name: str, event: str, phase: Phase, payload: str, config: str, timeout_ms: std.Option<u64>, context: str }
```

The parameters of `interceptor/invoke`.

- `payload: str`: The payload as JSON text.
- `context: str`: Identity, tracing and timing for the invocation, as a JSON object; empty for none.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-interceptors-InvokeResult"><a class="ref-name" href="#bloody_mcp-ext-interceptors-InvokeResult">bloody_mcp.ext.interceptors.InvokeResult</a><a class="ref-of" href="#of-bloody_mcp-ext-interceptors-InvokeResult">1 method</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/158002921d22256866fa7e83e1b4c9e9d4b9e457/pkg/bloody_mcp/ext/interceptors/interceptors.blood#L161" target="_blank" rel="noopener" title="bloody_mcp.ext.interceptors.InvokeResult on GitHub">pkg/bloody_mcp/ext/interceptors/interceptors.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct bloody_mcp.ext.interceptors.InvokeResult { interceptor: str, kind: Kind, phase: Phase, duration_ms: std.Option<u64>, info: str, valid: std.Option<bool>, severity: std.Option<str>, messages: std.Vec<Message>, suggestions: str, modified: std.Option<bool>, payload: str, recorded: std.Option<bool> }
```

The result of `interceptor/invoke`: the fields every result has, then those of its kind.



<!-- /untrusted -->

<div class="ref-members" id="of-bloody_mcp-ext-interceptors-InvokeResult">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="bloody_mcp-ext-interceptors-InvokeResult-blocks" data-of="bloody_mcp.ext.interceptors.InvokeResult"><a class="ref-name" href="#bloody_mcp-ext-interceptors-InvokeResult-blocks">bloody_mcp.ext.interceptors.InvokeResult.blocks</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/158002921d22256866fa7e83e1b4c9e9d4b9e457/pkg/bloody_mcp/ext/interceptors/interceptors.blood#L193" target="_blank" rel="noopener" title="bloody_mcp.ext.interceptors.InvokeResult.blocks on GitHub">pkg/bloody_mcp/ext/interceptors/interceptors.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.ext.interceptors.InvokeResult.blocks(r: InvokeResult) -> bool
```

Whether a validation result blocks: `valid` is false and its top-level `severity` is
`error`, or, without one, a message is an error or none says anything milder. The SEP leaves
which signal decides open (interceptors WG issue #51); this rule never lets an invalid result
with no severity pass.



<!-- /untrusted -->

</div>

<div class="ref-item" id="bloody_mcp-ext-interceptors-Message"><a class="ref-name" href="#bloody_mcp-ext-interceptors-Message">bloody_mcp.ext.interceptors.Message</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/158002921d22256866fa7e83e1b4c9e9d4b9e457/pkg/bloody_mcp/ext/interceptors/interceptors.blood#L150" target="_blank" rel="noopener" title="bloody_mcp.ext.interceptors.Message on GitHub">pkg/bloody_mcp/ext/interceptors/interceptors.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct bloody_mcp.ext.interceptors.Message { path: std.Option<str>, message: str, severity: str }
```

One finding of a validator.

- `severity: str`: `info`, `warn` or `error`.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-interceptors-Override"><a class="ref-name" href="#bloody_mcp-ext-interceptors-Override">bloody_mcp.ext.interceptors.Override</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/158002921d22256866fa7e83e1b4c9e9d4b9e457/pkg/bloody_mcp/ext/interceptors/interceptors.blood#L327" target="_blank" rel="noopener" title="bloody_mcp.ext.interceptors.Override on GitHub">pkg/bloody_mcp/ext/interceptors/interceptors.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct bloody_mcp.ext.interceptors.Override { fail_open: std.Option<bool>, priority_hint: str, mode: std.Option<Mode>, timeout_ms: std.Option<u64>, hooks: std.Vec<Hook> }
```

How the invoker runs one interceptor in its deployment. Unset fields keep the interceptor's
own defaults.

- `priority_hint: str`: A `priorityHint` as JSON text; empty keeps the interceptor's.
- `hooks: std.Vec<Hook>`: Narrows the hooks to these, which must be within the declared ones; empty keeps them.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-interceptors-Report"><a class="ref-name" href="#bloody_mcp-ext-interceptors-Report">bloody_mcp.ext.interceptors.Report</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/158002921d22256866fa7e83e1b4c9e9d4b9e457/pkg/bloody_mcp/ext/interceptors/interceptors.blood#L567" target="_blank" rel="noopener" title="bloody_mcp.ext.interceptors.Report on GitHub">pkg/bloody_mcp/ext/interceptors/interceptors.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct bloody_mcp.ext.interceptors.Report { payload: std.Option<str>, blocked: std.Option<jsonrpc.RpcError>, results: std.Vec<InvokeResult>, audit: std.Vec<InvokeResult>, sinks: std.Vec<Call> }
```

What a chain decided.

- `payload: std.Option<str>`: The payload to go on with, after every applied mutation; `.None` when blocked, so no mutation applies when one fails.
- `blocked: std.Option<jsonrpc.RpcError>`: Why the operation must not go ahead: `-32602` for a failed validation, `-32603` for a failed validator or mutator.
- `results: std.Vec<InvokeResult>`: The results of the validators and mutators that applied, in the order they ran.
- `audit: std.Vec<InvokeResult>`: The results of interceptors in audit mode: findings and shadow mutations, not applied.
- `sinks: std.Vec<Call>`: The sink invocations to send once the operation has gone ahead, without waiting on them or minding how they end. Empty when blocked.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-interceptors-Run"><a class="ref-name" href="#bloody_mcp-ext-interceptors-Run">bloody_mcp.ext.interceptors.Run</a><a class="ref-of" href="#of-bloody_mcp-ext-interceptors-Run">3 methods</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/158002921d22256866fa7e83e1b4c9e9d4b9e457/pkg/bloody_mcp/ext/interceptors/interceptors.blood#L409" target="_blank" rel="noopener" title="bloody_mcp.ext.interceptors.Run on GitHub">pkg/bloody_mcp/ext/interceptors/interceptors.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct bloody_mcp.ext.interceptors.Run
```

One run of a chain for one lifecycle event. Send each `Run.next` call and give its result
to `Run.feed` until there are none, then read `Run.finish`.



<!-- /untrusted -->

<div class="ref-members" id="of-bloody_mcp-ext-interceptors-Run">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="bloody_mcp-ext-interceptors-Run-feed" data-of="bloody_mcp.ext.interceptors.Run"><a class="ref-name" href="#bloody_mcp-ext-interceptors-Run-feed">bloody_mcp.ext.interceptors.Run.feed</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/158002921d22256866fa7e83e1b4c9e9d4b9e457/pkg/bloody_mcp/ext/interceptors/interceptors.blood#L495" target="_blank" rel="noopener" title="bloody_mcp.ext.interceptors.Run.feed on GitHub">pkg/bloody_mcp/ext/interceptors/interceptors.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.ext.interceptors.Run.feed(mut r: Run, outcome: Result<str, str>)
```

Gives the run the outcome of the call `Run.next` last returned: the `interceptor/invoke`
result as JSON text, or why it failed (an error response, a timeout, a lost connection).



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-interceptors-Run-finish" data-of="bloody_mcp.ext.interceptors.Run"><a class="ref-name" href="#bloody_mcp-ext-interceptors-Run-finish">bloody_mcp.ext.interceptors.Run.finish</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/158002921d22256866fa7e83e1b4c9e9d4b9e457/pkg/bloody_mcp/ext/interceptors/interceptors.blood#L584" target="_blank" rel="noopener" title="bloody_mcp.ext.interceptors.Run.finish on GitHub">pkg/bloody_mcp/ext/interceptors/interceptors.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.ext.interceptors.Run.finish(mut r: Run) -> Report
```

What the run decided. Call it once `Run.next` returns `.None`.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-interceptors-Run-next" data-of="bloody_mcp.ext.interceptors.Run"><a class="ref-name" href="#bloody_mcp-ext-interceptors-Run-next">bloody_mcp.ext.interceptors.Run.next</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/158002921d22256866fa7e83e1b4c9e9d4b9e457/pkg/bloody_mcp/ext/interceptors/interceptors.blood#L479" target="_blank" rel="noopener" title="bloody_mcp.ext.interceptors.Run.next on GitHub">pkg/bloody_mcp/ext/interceptors/interceptors.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.ext.interceptors.Run.next(mut r: Run) -> Option<Call>
```

The next invocation to send, or `.None` once the chain has decided.



<!-- /untrusted -->

</div>


## Enums

<div class="ref-item" id="bloody_mcp-ext-interceptors-Direction"><a class="ref-name" href="#bloody_mcp-ext-interceptors-Direction">bloody_mcp.ext.interceptors.Direction</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/158002921d22256866fa7e83e1b4c9e9d4b9e457/pkg/bloody_mcp/ext/interceptors/interceptors.blood#L393" target="_blank" rel="noopener" title="bloody_mcp.ext.interceptors.Direction on GitHub">pkg/bloody_mcp/ext/interceptors/interceptors.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub enum bloody_mcp.ext.interceptors.Direction { Sending, Receiving }
```

Whether the payload is leaving this side of a trust boundary or arriving at it, which
decides the order: mutate, validate, sink when sending; validate, mutate, sink when
receiving.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-interceptors-Kind"><a class="ref-name" href="#bloody_mcp-ext-interceptors-Kind">bloody_mcp.ext.interceptors.Kind</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/158002921d22256866fa7e83e1b4c9e9d4b9e457/pkg/bloody_mcp/ext/interceptors/interceptors.blood#L19" target="_blank" rel="noopener" title="bloody_mcp.ext.interceptors.Kind on GitHub">pkg/bloody_mcp/ext/interceptors/interceptors.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub enum bloody_mcp.ext.interceptors.Kind { Validation, Mutation, Sink }
```

What kind of interceptor this is.

- `Validation`: Checks the payload and returns pass or fail, never changing it.
- `Mutation`: Returns a transformed payload.
- `Sink`: Reacts to the payload, never blocking or changing the operation.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-interceptors-Mode"><a class="ref-name" href="#bloody_mcp-ext-interceptors-Mode">bloody_mcp.ext.interceptors.Mode</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/158002921d22256866fa7e83e1b4c9e9d4b9e457/pkg/bloody_mcp/ext/interceptors/interceptors.blood#L40" target="_blank" rel="noopener" title="bloody_mcp.ext.interceptors.Mode on GitHub">pkg/bloody_mcp/ext/interceptors/interceptors.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub enum bloody_mcp.ext.interceptors.Mode { Active, Audit }
```

`active` enforces; `audit` records what a validator or mutator would do without blocking
or applying it.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-interceptors-Phase"><a class="ref-name" href="#bloody_mcp-ext-interceptors-Phase">bloody_mcp.ext.interceptors.Phase</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/158002921d22256866fa7e83e1b4c9e9d4b9e457/pkg/bloody_mcp/ext/interceptors/interceptors.blood#L31" target="_blank" rel="noopener" title="bloody_mcp.ext.interceptors.Phase on GitHub">pkg/bloody_mcp/ext/interceptors/interceptors.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub enum bloody_mcp.ext.interceptors.Phase { Request, Response }
```

Whether an interceptor runs as an operation starts or as it completes.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-interceptors-Verdict"><a class="ref-name" href="#bloody_mcp-ext-interceptors-Verdict">bloody_mcp.ext.interceptors.Verdict</a><a class="ref-of" href="#of-bloody_mcp-ext-interceptors-Verdict">5 methods</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/158002921d22256866fa7e83e1b4c9e9d4b9e457/pkg/bloody_mcp/ext/interceptors/interceptors.blood#L209" target="_blank" rel="noopener" title="bloody_mcp.ext.interceptors.Verdict on GitHub">pkg/bloody_mcp/ext/interceptors/interceptors.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub enum bloody_mcp.ext.interceptors.Verdict { Checked { valid: bool, severity: std.Option<str>, messages: std.Vec<Message> }, Mutated { payload: str, modified: bool }, Recorded { recorded: bool } }
```

What one interceptor decided.

- `Checked { valid: bool, severity: std.Option<str>, messages: std.Vec<Message> }`: A validator's decision, with what it found.
- `Mutated { payload: str, modified: bool }`: A mutator's payload (JSON text), changed or not.
- `Recorded { recorded: bool }`: A sink accepted the event, or declined it.



<!-- /untrusted -->

<div class="ref-members" id="of-bloody_mcp-ext-interceptors-Verdict">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="bloody_mcp-ext-interceptors-Verdict-fail" data-of="bloody_mcp.ext.interceptors.Verdict"><a class="ref-name" href="#bloody_mcp-ext-interceptors-Verdict-fail">bloody_mcp.ext.interceptors.Verdict.fail</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/158002921d22256866fa7e83e1b4c9e9d4b9e457/pkg/bloody_mcp/ext/interceptors/interceptors.blood#L224" target="_blank" rel="noopener" title="bloody_mcp.ext.interceptors.Verdict.fail on GitHub">pkg/bloody_mcp/ext/interceptors/interceptors.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.ext.interceptors.Verdict.fail(message: str, path: str = "") -> Verdict
```

A validator's blocking failure, explained by `message` at `path` (a JSON path, or empty).



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-interceptors-Verdict-mutated" data-of="bloody_mcp.ext.interceptors.Verdict"><a class="ref-name" href="#bloody_mcp-ext-interceptors-Verdict-mutated">bloody_mcp.ext.interceptors.Verdict.mutated</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/158002921d22256866fa7e83e1b4c9e9d4b9e457/pkg/bloody_mcp/ext/interceptors/interceptors.blood#L234" target="_blank" rel="noopener" title="bloody_mcp.ext.interceptors.Verdict.mutated on GitHub">pkg/bloody_mcp/ext/interceptors/interceptors.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.ext.interceptors.Verdict.mutated(payload: str, modified: bool = true) -> Verdict
```

A mutator's result: `payload` (JSON text) and whether it differs from what it was given.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-interceptors-Verdict-pass" data-of="bloody_mcp.ext.interceptors.Verdict"><a class="ref-name" href="#bloody_mcp-ext-interceptors-Verdict-pass">bloody_mcp.ext.interceptors.Verdict.pass</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/158002921d22256866fa7e83e1b4c9e9d4b9e457/pkg/bloody_mcp/ext/interceptors/interceptors.blood#L219" target="_blank" rel="noopener" title="bloody_mcp.ext.interceptors.Verdict.pass on GitHub">pkg/bloody_mcp/ext/interceptors/interceptors.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.ext.interceptors.Verdict.pass() -> Verdict
```

A validator's pass.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-interceptors-Verdict-recorded" data-of="bloody_mcp.ext.interceptors.Verdict"><a class="ref-name" href="#bloody_mcp-ext-interceptors-Verdict-recorded">bloody_mcp.ext.interceptors.Verdict.recorded</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/158002921d22256866fa7e83e1b4c9e9d4b9e457/pkg/bloody_mcp/ext/interceptors/interceptors.blood#L239" target="_blank" rel="noopener" title="bloody_mcp.ext.interceptors.Verdict.recorded on GitHub">pkg/bloody_mcp/ext/interceptors/interceptors.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.ext.interceptors.Verdict.recorded() -> Verdict
```

A sink's acknowledgment that it accepted the event.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-interceptors-Verdict-warn" data-of="bloody_mcp.ext.interceptors.Verdict"><a class="ref-name" href="#bloody_mcp-ext-interceptors-Verdict-warn">bloody_mcp.ext.interceptors.Verdict.warn</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/158002921d22256866fa7e83e1b4c9e9d4b9e457/pkg/bloody_mcp/ext/interceptors/interceptors.blood#L229" target="_blank" rel="noopener" title="bloody_mcp.ext.interceptors.Verdict.warn on GitHub">pkg/bloody_mcp/ext/interceptors/interceptors.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.ext.interceptors.Verdict.warn(message: str) -> Verdict
```

A validator's warning, which never blocks.



<!-- /untrusted -->

</div>


## Services

<div class="ref-item" id="bloody_mcp-ext-interceptors-Interceptors"><a class="ref-name" href="#bloody_mcp-ext-interceptors-Interceptors">bloody_mcp.ext.interceptors.Interceptors</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/158002921d22256866fa7e83e1b4c9e9d4b9e457/pkg/bloody_mcp/ext/interceptors/interceptors.blood#L244" target="_blank" rel="noopener" title="bloody_mcp.ext.interceptors.Interceptors on GitHub">pkg/bloody_mcp/ext/interceptors/interceptors.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub shareable service bloody_mcp.ext.interceptors.Interceptors
```

The interceptors an interceptor server offers.



<!-- /untrusted -->


## Layers

<div class="ref-item" id="bloody_mcp-ext-interceptors-Server"><a class="ref-name" href="#bloody_mcp-ext-interceptors-Server">bloody_mcp.ext.interceptors.Server</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/158002921d22256866fa7e83e1b4c9e9d4b9e457/pkg/bloody_mcp/ext/interceptors/interceptors.blood#L256" target="_blank" rel="noopener" title="bloody_mcp.ext.interceptors.Server on GitHub">pkg/bloody_mcp/ext/interceptors/interceptors.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub layer bloody_mcp.ext.interceptors.Server: bloody_mcp.Handler needs { bloody_mcp.Handler, Interceptors }
```

Serves `interceptors/list` and `interceptor/invoke` for `Interceptors` above the
`bloody_mcp.Handler` below, and advertises the extension with the events its interceptors cover.



<!-- /untrusted -->


## Functions

<div class="ref-item" id="bloody_mcp-ext-interceptors-discover"><a class="ref-name" href="#bloody_mcp-ext-interceptors-discover">bloody_mcp.ext.interceptors.discover</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/158002921d22256866fa7e83e1b4c9e9d4b9e457/pkg/bloody_mcp/ext/interceptors/interceptors.blood#L611" target="_blank" rel="noopener" title="bloody_mcp.ext.interceptors.discover on GitHub">pkg/bloody_mcp/ext/interceptors/interceptors.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.ext.interceptors.discover<T: ?Discard + bloody_mcp.Transport>(mut c: bloody_mcp.Client<T>, event: Option<str> = .None) -> Vec<Interceptor> needs { bloody_mcp.ClientHandler } fails { jsonrpc.Error, std.sys.IoError }
```

The interceptors server `c` offers, optionally only those hooked on `event`.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-interceptors-dispatch_sinks"><a class="ref-name" href="#bloody_mcp-ext-interceptors-dispatch_sinks">bloody_mcp.ext.interceptors.dispatch_sinks</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/158002921d22256866fa7e83e1b4c9e9d4b9e457/pkg/bloody_mcp/ext/interceptors/interceptors.blood#L636" target="_blank" rel="noopener" title="bloody_mcp.ext.interceptors.dispatch_sinks on GitHub">pkg/bloody_mcp/ext/interceptors/interceptors.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.ext.interceptors.dispatch_sinks<T: ?Discard + bloody_mcp.Transport>(mut c: bloody_mcp.Client<T>, sinks: Vec<Call>) -> u64 needs { bloody_mcp.ClientHandler }
```

Sends each sink invocation to `c`, ignoring their results and failures. Call it after the
operation the chain guarded has gone ahead.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-interceptors-hooks_match"><a class="ref-name" href="#bloody_mcp-ext-interceptors-hooks_match">bloody_mcp.ext.interceptors.hooks_match</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/158002921d22256866fa7e83e1b4c9e9d4b9e457/pkg/bloody_mcp/ext/interceptors/interceptors.blood#L95" target="_blank" rel="noopener" title="bloody_mcp.ext.interceptors.hooks_match on GitHub">pkg/bloody_mcp/ext/interceptors/interceptors.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.ext.interceptors.hooks_match(hooks: Vec<Hook>, event: str, phase: Phase) -> bool
```

Whether one of `hooks` covers `event` in `phase`: an exact name, `*`, or a `namespace/*`
wildcard.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-interceptors-priority_in"><a class="ref-name" href="#bloody_mcp-ext-interceptors-priority_in">bloody_mcp.ext.interceptors.priority_in</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/158002921d22256866fa7e83e1b4c9e9d4b9e457/pkg/bloody_mcp/ext/interceptors/interceptors.blood#L111" target="_blank" rel="noopener" title="bloody_mcp.ext.interceptors.priority_in on GitHub">pkg/bloody_mcp/ext/interceptors/interceptors.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.ext.interceptors.priority_in(hint: str, phase: Phase) -> i64
```

The priority of `hint` (a `priorityHint` as JSON text) in `phase`; 0 when unset.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-interceptors-run"><a class="ref-name" href="#bloody_mcp-ext-interceptors-run">bloody_mcp.ext.interceptors.run</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/158002921d22256866fa7e83e1b4c9e9d4b9e457/pkg/bloody_mcp/ext/interceptors/interceptors.blood#L619" target="_blank" rel="noopener" title="bloody_mcp.ext.interceptors.run on GitHub">pkg/bloody_mcp/ext/interceptors/interceptors.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.ext.interceptors.run<T: ?Discard + bloody_mcp.Transport>(mut c: bloody_mcp.Client<T>, chain: Chain, event: str, phase: Phase, direction: Direction, payload: str) -> Report needs { bloody_mcp.ClientHandler } fails { std.sys.IoError }
```

Runs `chain` for `event` in `phase`, sending every invocation to the one interceptor
server `c`. A failed invocation is fed to the run, which applies `failOpen`; sinks are left
in the report for `dispatch_sinks`.



<!-- /untrusted -->


## Constants

<div class="ref-item" id="bloody_mcp-ext-interceptors-EXTENSION"><a class="ref-name" href="#bloody_mcp-ext-interceptors-EXTENSION">bloody_mcp.ext.interceptors.EXTENSION</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/158002921d22256866fa7e83e1b4c9e9d4b9e457/pkg/bloody_mcp/ext/interceptors/interceptors.blood#L14" target="_blank" rel="noopener" title="bloody_mcp.ext.interceptors.EXTENSION on GitHub">pkg/bloody_mcp/ext/interceptors/interceptors.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub const bloody_mcp.ext.interceptors.EXTENSION: str
```

The extension identifier.



<!-- /untrusted -->


## Trait implementations

<p class="ref-impls"><code id="bloody_mcp-ext-interceptors-Chain-Eq_for_Error">Eq for bloody_mcp.ext.interceptors.Chain.Error</code> <code id="bloody_mcp-ext-interceptors-Chain-Show_for_Error">Show for bloody_mcp.ext.interceptors.Chain.Error</code> <code id="bloody_mcp-ext-interceptors-Eq_for_Call">Eq for bloody_mcp.ext.interceptors.Call</code> <code id="bloody_mcp-ext-interceptors-Eq_for_Chain">Eq for bloody_mcp.ext.interceptors.Chain</code> <code id="bloody_mcp-ext-interceptors-Eq_for_Compat">Eq for bloody_mcp.ext.interceptors.Compat</code> <code id="bloody_mcp-ext-interceptors-Eq_for_Direction">Eq for bloody_mcp.ext.interceptors.Direction</code> <code id="bloody_mcp-ext-interceptors-Eq_for_Entry">Eq for bloody_mcp.ext.interceptors.Entry</code> <code id="bloody_mcp-ext-interceptors-Eq_for_Hook">Eq for bloody_mcp.ext.interceptors.Hook</code> <code id="bloody_mcp-ext-interceptors-Eq_for_Interceptor">Eq for bloody_mcp.ext.interceptors.Interceptor</code> <code id="bloody_mcp-ext-interceptors-Eq_for_InvokeParams">Eq for bloody_mcp.ext.interceptors.InvokeParams</code> <code id="bloody_mcp-ext-interceptors-Eq_for_InvokeResult">Eq for bloody_mcp.ext.interceptors.InvokeResult</code> <code id="bloody_mcp-ext-interceptors-Eq_for_Kind">Eq for bloody_mcp.ext.interceptors.Kind</code> <code id="bloody_mcp-ext-interceptors-Eq_for_Message">Eq for bloody_mcp.ext.interceptors.Message</code> <code id="bloody_mcp-ext-interceptors-Eq_for_Mode">Eq for bloody_mcp.ext.interceptors.Mode</code> <code id="bloody_mcp-ext-interceptors-Eq_for_Override">Eq for bloody_mcp.ext.interceptors.Override</code> <code id="bloody_mcp-ext-interceptors-Eq_for_Phase">Eq for bloody_mcp.ext.interceptors.Phase</code> <code id="bloody_mcp-ext-interceptors-Eq_for_Report">Eq for bloody_mcp.ext.interceptors.Report</code> <code id="bloody_mcp-ext-interceptors-Eq_for_Step">Eq for bloody_mcp.ext.interceptors.Step</code> <code id="bloody_mcp-ext-interceptors-Eq_for_Verdict">Eq for bloody_mcp.ext.interceptors.Verdict</code> <code id="bloody_mcp-ext-interceptors-Interceptor-Eq_for_Page">Eq for bloody_mcp.ext.interceptors.Interceptor.Page</code> <code id="bloody_mcp-ext-interceptors-Interceptor-Json_for_Page">std.Json for bloody_mcp.ext.interceptors.Interceptor.Page</code> <code id="bloody_mcp-ext-interceptors-Interceptor-Show_for_Page">Show for bloody_mcp.ext.interceptors.Interceptor.Page</code> <code id="bloody_mcp-ext-interceptors-Json_for_Compat">std.Json for bloody_mcp.ext.interceptors.Compat</code> <code id="bloody_mcp-ext-interceptors-Json_for_Hook">std.Json for bloody_mcp.ext.interceptors.Hook</code> <code id="bloody_mcp-ext-interceptors-Json_for_Interceptor">std.Json for bloody_mcp.ext.interceptors.Interceptor</code> <code id="bloody_mcp-ext-interceptors-Json_for_InvokeParams">std.Json for bloody_mcp.ext.interceptors.InvokeParams</code> <code id="bloody_mcp-ext-interceptors-Json_for_InvokeResult">std.Json for bloody_mcp.ext.interceptors.InvokeResult</code> <code id="bloody_mcp-ext-interceptors-Json_for_Kind">std.Json for bloody_mcp.ext.interceptors.Kind</code> <code id="bloody_mcp-ext-interceptors-Json_for_Message">std.Json for bloody_mcp.ext.interceptors.Message</code> <code id="bloody_mcp-ext-interceptors-Json_for_Mode">std.Json for bloody_mcp.ext.interceptors.Mode</code> <code id="bloody_mcp-ext-interceptors-Json_for_Phase">std.Json for bloody_mcp.ext.interceptors.Phase</code> <code id="bloody_mcp-ext-interceptors-Show_for_Call">Show for bloody_mcp.ext.interceptors.Call</code> <code id="bloody_mcp-ext-interceptors-Show_for_Chain">Show for bloody_mcp.ext.interceptors.Chain</code> <code id="bloody_mcp-ext-interceptors-Show_for_Compat">Show for bloody_mcp.ext.interceptors.Compat</code> <code id="bloody_mcp-ext-interceptors-Show_for_Direction">Show for bloody_mcp.ext.interceptors.Direction</code> <code id="bloody_mcp-ext-interceptors-Show_for_Entry">Show for bloody_mcp.ext.interceptors.Entry</code> <code id="bloody_mcp-ext-interceptors-Show_for_Hook">Show for bloody_mcp.ext.interceptors.Hook</code> <code id="bloody_mcp-ext-interceptors-Show_for_Interceptor">Show for bloody_mcp.ext.interceptors.Interceptor</code> <code id="bloody_mcp-ext-interceptors-Show_for_InvokeParams">Show for bloody_mcp.ext.interceptors.InvokeParams</code> <code id="bloody_mcp-ext-interceptors-Show_for_InvokeResult">Show for bloody_mcp.ext.interceptors.InvokeResult</code> <code id="bloody_mcp-ext-interceptors-Show_for_Kind">Show for bloody_mcp.ext.interceptors.Kind</code> <code id="bloody_mcp-ext-interceptors-Show_for_Message">Show for bloody_mcp.ext.interceptors.Message</code> <code id="bloody_mcp-ext-interceptors-Show_for_Mode">Show for bloody_mcp.ext.interceptors.Mode</code> <code id="bloody_mcp-ext-interceptors-Show_for_Override">Show for bloody_mcp.ext.interceptors.Override</code> <code id="bloody_mcp-ext-interceptors-Show_for_Phase">Show for bloody_mcp.ext.interceptors.Phase</code> <code id="bloody_mcp-ext-interceptors-Show_for_Report">Show for bloody_mcp.ext.interceptors.Report</code> <code id="bloody_mcp-ext-interceptors-Show_for_Step">Show for bloody_mcp.ext.interceptors.Step</code> <code id="bloody_mcp-ext-interceptors-Show_for_Verdict">Show for bloody_mcp.ext.interceptors.Verdict</code></p>


## Files

| File | Items |
|---|---|
| [pkg/bloody_mcp/ext/interceptors/interceptors.blood](https://github.com/dbettin/bloody-mcp/blob/158002921d22256866fa7e83e1b4c9e9d4b9e457/pkg/bloody_mcp/ext/interceptors/interceptors.blood) | 39 |

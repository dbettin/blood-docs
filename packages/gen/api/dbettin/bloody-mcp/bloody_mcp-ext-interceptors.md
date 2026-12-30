---
title: bloody_mcp.ext.interceptors
description: Preview support for the interceptors extension (SEP-2624, `io.modelcontextprotocol/interceptors`): validators, mutators and sinks that an interceptor server offers through `interceptors/list` and `interceptor/invoke`, and the chain an invoker runs them in. The extension is a draft that may still change; add this package only to opt in. 42 public items.
---

<!-- untrusted -->

Preview support for the interceptors extension (SEP-2624, `io.modelcontextprotocol/interceptors`): validators, mutators and sinks that an interceptor server offers through `interceptors/list` and `interceptor/invoke`, and the chain an invoker runs them in. The extension is a draft that may still change; add this package only to opt in.

<!-- /untrusted -->

```sh
blood pkg add github:dbettin/bloody-mcp --rev 680cad14304242cf0f7d1fac5a85b4777723e123 --path pkg/bloody_mcp/ext/interceptors --name bloody_mcp.ext.interceptors
```

## API

Generated with `blood map` and `blood show` from blood 0.0.27. Parameters borrow unless the signature says `mut` or `move`.

<div class="ref-start"></div>

## Structs

<div class="ref-item" id="bloody_mcp-ext-interceptors-Chain"><a class="ref-name" href="#bloody_mcp-ext-interceptors-Chain">bloody_mcp.ext.interceptors.Chain</a><a class="ref-of" href="#of-bloody_mcp-ext-interceptors-Chain">2 methods</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/ext/interceptors/interceptors.blood#L436" target="_blank" rel="noopener" title="bloody_mcp.ext.interceptors.Chain on GitHub">pkg/bloody_mcp/ext/interceptors/interceptors.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct bloody_mcp.ext.interceptors.Chain
```

The interceptors an invoker applies, with their overrides checked.



<!-- /untrusted -->

<div class="ref-members" id="of-bloody_mcp-ext-interceptors-Chain">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="bloody_mcp-ext-interceptors-Chain-new" data-of="bloody_mcp.ext.interceptors.Chain"><a class="ref-name" href="#bloody_mcp-ext-interceptors-Chain-new">bloody_mcp.ext.interceptors.Chain.new</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/ext/interceptors/interceptors.blood#L448" target="_blank" rel="noopener" title="bloody_mcp.ext.interceptors.Chain.new on GitHub">pkg/bloody_mcp/ext/interceptors/interceptors.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.ext.interceptors.Chain.new(entries: Vec<Chain.Entry>) -> Chain fails { Chain.Error }
```

A chain of `entries`, refusing sinks in audit mode (declared or overridden) and hook
overrides that reach events or phases the interceptor doesn't declare.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-interceptors-Chain-start" data-of="bloody_mcp.ext.interceptors.Chain"><a class="ref-name" href="#bloody_mcp-ext-interceptors-Chain-start">bloody_mcp.ext.interceptors.Chain.start</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/ext/interceptors/interceptors.blood#L521" target="_blank" rel="noopener" title="bloody_mcp.ext.interceptors.Chain.start on GitHub">pkg/bloody_mcp/ext/interceptors/interceptors.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.ext.interceptors.Chain.start(c: Chain, event: str, phase: Phase, direction: Direction, payload: str, context: str = "") -> Chain.Run
```

Starts running the chain for `event` in `phase` on `payload` (JSON text). `context` is the
invocation context as a JSON object, or empty.



<!-- /untrusted -->

</div>

<div class="ref-item" id="bloody_mcp-ext-interceptors-Chain-Call"><a class="ref-name" href="#bloody_mcp-ext-interceptors-Chain-Call">bloody_mcp.ext.interceptors.Chain.Call</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/ext/interceptors/interceptors.blood#L487" target="_blank" rel="noopener" title="bloody_mcp.ext.interceptors.Chain.Call on GitHub">pkg/bloody_mcp/ext/interceptors/interceptors.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct bloody_mcp.ext.interceptors.Chain.Call { server: u64, interceptor: str, params: str }
```

One `interceptor/invoke` the invoker sends to server `server`.

- `params: str`: The `interceptor/invoke` params as JSON text.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-interceptors-Chain-Entry"><a class="ref-name" href="#bloody_mcp-ext-interceptors-Chain-Entry">bloody_mcp.ext.interceptors.Chain.Entry</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/ext/interceptors/interceptors.blood#L427" target="_blank" rel="noopener" title="bloody_mcp.ext.interceptors.Chain.Entry on GitHub">pkg/bloody_mcp/ext/interceptors/interceptors.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct bloody_mcp.ext.interceptors.Chain.Entry { server: u64, interceptor: bloody_mcp.ext.interceptors.Interceptor, overrides: Override }
```

One interceptor the invoker applies: which server offered it, its descriptor, and the
invoker's overrides.

- `server: u64`: The invoker's own number for the server that listed this interceptor.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-interceptors-Chain-Error"><a class="ref-name" href="#bloody_mcp-ext-interceptors-Chain-Error">bloody_mcp.ext.interceptors.Chain.Error</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/ext/interceptors/interceptors.blood#L442" target="_blank" rel="noopener" title="bloody_mcp.ext.interceptors.Chain.Error on GitHub">pkg/bloody_mcp/ext/interceptors/interceptors.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct bloody_mcp.ext.interceptors.Chain.Error { message: str }
```

Why a chain can't be built.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-interceptors-Chain-Override"><a class="ref-name" href="#bloody_mcp-ext-interceptors-Chain-Override">bloody_mcp.ext.interceptors.Chain.Override</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/ext/interceptors/interceptors.blood#L414" target="_blank" rel="noopener" title="bloody_mcp.ext.interceptors.Chain.Override on GitHub">pkg/bloody_mcp/ext/interceptors/interceptors.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct bloody_mcp.ext.interceptors.Chain.Override { fail_open: std.Option<bool>, priority_hint: str, mode: std.Option<bloody_mcp.ext.interceptors.Mode>, timeout_ms: std.Option<u64>, hooks: std.Vec<bloody_mcp.ext.interceptors.Interceptor.Hook> }
```

How the invoker runs one interceptor in its deployment. Unset fields keep the interceptor's
own defaults.

- `priority_hint: str`: A `priorityHint` as JSON text; empty keeps the interceptor's.
- `hooks: std.Vec<bloody_mcp.ext.interceptors.Interceptor.Hook>`: Narrows the hooks to these, which must be within the declared ones; empty keeps them.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-interceptors-Chain-Report"><a class="ref-name" href="#bloody_mcp-ext-interceptors-Chain-Report">bloody_mcp.ext.interceptors.Chain.Report</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/ext/interceptors/interceptors.blood#L654" target="_blank" rel="noopener" title="bloody_mcp.ext.interceptors.Chain.Report on GitHub">pkg/bloody_mcp/ext/interceptors/interceptors.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct bloody_mcp.ext.interceptors.Chain.Report { payload: std.Option<str>, blocked: std.Option<jsonrpc.RpcError>, results: std.Vec<bloody_mcp.ext.interceptors.Interceptor.Result>, audit: std.Vec<bloody_mcp.ext.interceptors.Interceptor.Result>, sinks: std.Vec<Call> }
```

What a chain decided.

- `payload: std.Option<str>`: The payload to go on with, after every applied mutation; `.None` when blocked, so no mutation applies when one fails.
- `blocked: std.Option<jsonrpc.RpcError>`: Why the operation must not go ahead: `-32602` for a failed validation, `-32603` for a failed validator or mutator.
- `results: std.Vec<bloody_mcp.ext.interceptors.Interceptor.Result>`: The results of the validators and mutators that applied, in the order they ran.
- `audit: std.Vec<bloody_mcp.ext.interceptors.Interceptor.Result>`: The results of interceptors in audit mode: findings and shadow mutations, not applied.
- `sinks: std.Vec<Call>`: The sink invocations to send once the operation has gone ahead, without waiting on them or minding how they end. Empty when blocked.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-interceptors-Chain-Run"><a class="ref-name" href="#bloody_mcp-ext-interceptors-Chain-Run">bloody_mcp.ext.interceptors.Chain.Run</a><a class="ref-of" href="#of-bloody_mcp-ext-interceptors-Chain-Run">3 methods</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/ext/interceptors/interceptors.blood#L496" target="_blank" rel="noopener" title="bloody_mcp.ext.interceptors.Chain.Run on GitHub">pkg/bloody_mcp/ext/interceptors/interceptors.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct bloody_mcp.ext.interceptors.Chain.Run
```

One run of a chain for one lifecycle event. Send each `Chain.Run.next` call and give its result
to `Chain.Run.feed` until there are none, then read `Chain.Run.finish`.



<!-- /untrusted -->

<div class="ref-members" id="of-bloody_mcp-ext-interceptors-Chain-Run">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="bloody_mcp-ext-interceptors-Chain-Run-feed" data-of="bloody_mcp.ext.interceptors.Chain.Run"><a class="ref-name" href="#bloody_mcp-ext-interceptors-Chain-Run-feed">bloody_mcp.ext.interceptors.Chain.Run.feed</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/ext/interceptors/interceptors.blood#L582" target="_blank" rel="noopener" title="bloody_mcp.ext.interceptors.Chain.Run.feed on GitHub">pkg/bloody_mcp/ext/interceptors/interceptors.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.ext.interceptors.Chain.Run.feed(mut r: Chain.Run, outcome: Result<str, str>)
```

Gives the run the outcome of the call `Chain.Run.next` last returned: the `interceptor/invoke`
result as JSON text, or why it failed (an error response, a timeout, a lost connection).



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-interceptors-Chain-Run-finish" data-of="bloody_mcp.ext.interceptors.Chain.Run"><a class="ref-name" href="#bloody_mcp-ext-interceptors-Chain-Run-finish">bloody_mcp.ext.interceptors.Chain.Run.finish</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/ext/interceptors/interceptors.blood#L671" target="_blank" rel="noopener" title="bloody_mcp.ext.interceptors.Chain.Run.finish on GitHub">pkg/bloody_mcp/ext/interceptors/interceptors.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.ext.interceptors.Chain.Run.finish(mut r: Chain.Run) -> Chain.Report
```

What the run decided. Call it once `Chain.Run.next` returns `.None`.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-interceptors-Chain-Run-next" data-of="bloody_mcp.ext.interceptors.Chain.Run"><a class="ref-name" href="#bloody_mcp-ext-interceptors-Chain-Run-next">bloody_mcp.ext.interceptors.Chain.Run.next</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/ext/interceptors/interceptors.blood#L566" target="_blank" rel="noopener" title="bloody_mcp.ext.interceptors.Chain.Run.next on GitHub">pkg/bloody_mcp/ext/interceptors/interceptors.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.ext.interceptors.Chain.Run.next(mut r: Chain.Run) -> Option<Chain.Call>
```

The next invocation to send, or `.None` once the chain has decided.



<!-- /untrusted -->

</div>

<div class="ref-item" id="bloody_mcp-ext-interceptors-Interceptor"><a class="ref-name" href="#bloody_mcp-ext-interceptors-Interceptor">bloody_mcp.ext.interceptors.Interceptor</a><a class="ref-of" href="#of-bloody_mcp-ext-interceptors-Interceptor">4 methods</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/ext/interceptors/interceptors.blood#L77" target="_blank" rel="noopener" title="bloody_mcp.ext.interceptors.Interceptor on GitHub">pkg/bloody_mcp/ext/interceptors/interceptors.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct bloody_mcp.ext.interceptors.Interceptor { name: str, version: std.Option<str>, description: std.Option<str>, kind: Kind, hooks: std.Vec<bloody_mcp.ext.interceptors.Interceptor.Hook>, mode: std.Option<Mode>, fail_open: std.Option<bool>, priority_hint: str, compat: std.Option<bloody_mcp.ext.interceptors.Interceptor.Compat>, config_schema: str }
```

An interceptor, as `interceptors/list` describes it.

- `priority_hint: str`: A number for both phases, or `{"request":n,"response":n}`, as JSON text; empty for 0.
- `config_schema: str`: JSON Schema of the `config` an invocation may pass; empty means none.



<!-- /untrusted -->

<div class="ref-members" id="of-bloody_mcp-ext-interceptors-Interceptor">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="bloody_mcp-ext-interceptors-Interceptor-covers" data-of="bloody_mcp.ext.interceptors.Interceptor"><a class="ref-name" href="#bloody_mcp-ext-interceptors-Interceptor-covers">bloody_mcp.ext.interceptors.Interceptor.covers</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/ext/interceptors/interceptors.blood#L119" target="_blank" rel="noopener" title="bloody_mcp.ext.interceptors.Interceptor.covers on GitHub">pkg/bloody_mcp/ext/interceptors/interceptors.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.ext.interceptors.Interceptor.covers(i: Interceptor, event: str, phase: Phase) -> bool
```

Whether the interceptor runs on `event` in `phase`.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-interceptors-Interceptor-new" data-of="bloody_mcp.ext.interceptors.Interceptor"><a class="ref-name" href="#bloody_mcp-ext-interceptors-Interceptor-new">bloody_mcp.ext.interceptors.Interceptor.new</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/ext/interceptors/interceptors.blood#L101" target="_blank" rel="noopener" title="bloody_mcp.ext.interceptors.Interceptor.new on GitHub">pkg/bloody_mcp/ext/interceptors/interceptors.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.ext.interceptors.Interceptor.new(name: str, kind: Kind, events: Vec<str>, phase: Phase) -> Interceptor
```

An interceptor named `name` of `kind` on `events` in `phase`.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-interceptors-Interceptor-with_hook" data-of="bloody_mcp.ext.interceptors.Interceptor"><a class="ref-name" href="#bloody_mcp-ext-interceptors-Interceptor-with_hook">bloody_mcp.ext.interceptors.Interceptor.with_hook</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/ext/interceptors/interceptors.blood#L106" target="_blank" rel="noopener" title="bloody_mcp.ext.interceptors.Interceptor.with_hook on GitHub">pkg/bloody_mcp/ext/interceptors/interceptors.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.ext.interceptors.Interceptor.with_hook(move i: Interceptor, events: Vec<str>, phase: Phase) -> Interceptor
```

The interceptor, also running on `events` in `phase`.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-interceptors-Interceptor-with_priority" data-of="bloody_mcp.ext.interceptors.Interceptor"><a class="ref-name" href="#bloody_mcp-ext-interceptors-Interceptor-with_priority">bloody_mcp.ext.interceptors.Interceptor.with_priority</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/ext/interceptors/interceptors.blood#L114" target="_blank" rel="noopener" title="bloody_mcp.ext.interceptors.Interceptor.with_priority on GitHub">pkg/bloody_mcp/ext/interceptors/interceptors.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.ext.interceptors.Interceptor.with_priority(move i: Interceptor, request: i64, response: i64) -> Interceptor
```

The interceptor with its place among mutators in each phase: lower numbers run first, and 0
is the default.



<!-- /untrusted -->

</div>

<div class="ref-item" id="bloody_mcp-ext-interceptors-Interceptor-Call"><a class="ref-name" href="#bloody_mcp-ext-interceptors-Interceptor-Call">bloody_mcp.ext.interceptors.Interceptor.Call</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/ext/interceptors/interceptors.blood#L162" target="_blank" rel="noopener" title="bloody_mcp.ext.interceptors.Interceptor.Call on GitHub">pkg/bloody_mcp/ext/interceptors/interceptors.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct bloody_mcp.ext.interceptors.Interceptor.Call { name: str, event: str, phase: bloody_mcp.ext.interceptors.Phase, payload: str, config: str, timeout_ms: std.Option<u64>, context: str }
```

The parameters of `interceptor/invoke`.

- `payload: str`: The payload as JSON text.
- `context: str`: Identity, tracing and timing for the invocation, as a JSON object; empty for none.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-interceptors-Interceptor-Compat"><a class="ref-name" href="#bloody_mcp-ext-interceptors-Interceptor-Compat">bloody_mcp.ext.interceptors.Interceptor.Compat</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/ext/interceptors/interceptors.blood#L68" target="_blank" rel="noopener" title="bloody_mcp.ext.interceptors.Interceptor.Compat on GitHub">pkg/bloody_mcp/ext/interceptors/interceptors.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct bloody_mcp.ext.interceptors.Interceptor.Compat { min_protocol: str, max_protocol: std.Option<str> }
```

The protocol versions an interceptor works with.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-interceptors-Interceptor-Hook"><a class="ref-name" href="#bloody_mcp-ext-interceptors-Interceptor-Hook">bloody_mcp.ext.interceptors.Interceptor.Hook</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/ext/interceptors/interceptors.blood#L60" target="_blank" rel="noopener" title="bloody_mcp.ext.interceptors.Interceptor.Hook on GitHub">pkg/bloody_mcp/ext/interceptors/interceptors.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct bloody_mcp.ext.interceptors.Interceptor.Hook { events: std.Vec<str>, phase: bloody_mcp.ext.interceptors.Phase }
```

The lifecycle events (such as `tools/call`, `*` or `resources/*`) and the phase an
interceptor runs on.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-interceptors-Interceptor-Message"><a class="ref-name" href="#bloody_mcp-ext-interceptors-Interceptor-Message">bloody_mcp.ext.interceptors.Interceptor.Message</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/ext/interceptors/interceptors.blood#L180" target="_blank" rel="noopener" title="bloody_mcp.ext.interceptors.Interceptor.Message on GitHub">pkg/bloody_mcp/ext/interceptors/interceptors.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct bloody_mcp.ext.interceptors.Interceptor.Message { path: std.Option<str>, message: str, severity: bloody_mcp.ext.interceptors.Severity }
```

One finding of a validator.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-interceptors-Interceptor-Page"><a class="ref-name" href="#bloody_mcp-ext-interceptors-Interceptor-Page">bloody_mcp.ext.interceptors.Interceptor.Page</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/ext/interceptors/interceptors.blood#L155" target="_blank" rel="noopener" title="bloody_mcp.ext.interceptors.Interceptor.Page on GitHub">pkg/bloody_mcp/ext/interceptors/interceptors.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct bloody_mcp.ext.interceptors.Interceptor.Page { interceptors: std.Vec<bloody_mcp.ext.interceptors.Interceptor> }
```

The result of `interceptors/list`.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-interceptors-Interceptor-Result"><a class="ref-name" href="#bloody_mcp-ext-interceptors-Interceptor-Result">bloody_mcp.ext.interceptors.Interceptor.Result</a><a class="ref-of" href="#of-bloody_mcp-ext-interceptors-Interceptor-Result">1 method</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/ext/interceptors/interceptors.blood#L190" target="_blank" rel="noopener" title="bloody_mcp.ext.interceptors.Interceptor.Result on GitHub">pkg/bloody_mcp/ext/interceptors/interceptors.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct bloody_mcp.ext.interceptors.Interceptor.Result { interceptor: str, kind: bloody_mcp.ext.interceptors.Kind, phase: bloody_mcp.ext.interceptors.Phase, duration_ms: std.Option<u64>, info: str, valid: std.Option<bool>, severity: std.Option<bloody_mcp.ext.interceptors.Severity>, messages: std.Vec<Message>, suggestions: str, modified: std.Option<bool>, payload: str, recorded: std.Option<bool> }
```

The result of `interceptor/invoke`: the fields every result has, then those of its kind.



<!-- /untrusted -->

<div class="ref-members" id="of-bloody_mcp-ext-interceptors-Interceptor-Result">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="bloody_mcp-ext-interceptors-Interceptor-Result-blocks" data-of="bloody_mcp.ext.interceptors.Interceptor.Result"><a class="ref-name" href="#bloody_mcp-ext-interceptors-Interceptor-Result-blocks">bloody_mcp.ext.interceptors.Interceptor.Result.blocks</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/ext/interceptors/interceptors.blood#L222" target="_blank" rel="noopener" title="bloody_mcp.ext.interceptors.Interceptor.Result.blocks on GitHub">pkg/bloody_mcp/ext/interceptors/interceptors.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.ext.interceptors.Interceptor.Result.blocks(r: Interceptor.Result) -> bool
```

Whether a validation result blocks: `valid` is false and its top-level `severity` is
`error`, or, without one, a message is an error or none says anything milder. The SEP leaves
which signal decides open (interceptors WG issue #51); this rule never lets an invalid result
with no severity pass.



<!-- /untrusted -->

</div>


## Enums

<div class="ref-item" id="bloody_mcp-ext-interceptors-Direction"><a class="ref-name" href="#bloody_mcp-ext-interceptors-Direction">bloody_mcp.ext.interceptors.Direction</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/ext/interceptors/interceptors.blood#L480" target="_blank" rel="noopener" title="bloody_mcp.ext.interceptors.Direction on GitHub">pkg/bloody_mcp/ext/interceptors/interceptors.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub enum bloody_mcp.ext.interceptors.Direction { Sending, Receiving }
```

Whether the payload is leaving this side of a trust boundary or arriving at it, which
decides the order: mutate, validate, sink when sending; validate, mutate, sink when
receiving.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-interceptors-Kind"><a class="ref-name" href="#bloody_mcp-ext-interceptors-Kind">bloody_mcp.ext.interceptors.Kind</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/ext/interceptors/interceptors.blood#L22" target="_blank" rel="noopener" title="bloody_mcp.ext.interceptors.Kind on GitHub">pkg/bloody_mcp/ext/interceptors/interceptors.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub enum bloody_mcp.ext.interceptors.Kind { Validation, Mutation, Sink }
```

What kind of interceptor this is.

- `Validation`: Checks the payload and returns pass or fail, never changing it.
- `Mutation`: Returns a transformed payload.
- `Sink`: Reacts to the payload, never blocking or changing the operation.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-interceptors-Mode"><a class="ref-name" href="#bloody_mcp-ext-interceptors-Mode">bloody_mcp.ext.interceptors.Mode</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/ext/interceptors/interceptors.blood#L43" target="_blank" rel="noopener" title="bloody_mcp.ext.interceptors.Mode on GitHub">pkg/bloody_mcp/ext/interceptors/interceptors.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub enum bloody_mcp.ext.interceptors.Mode { Active, Audit }
```

`active` enforces; `audit` records what a validator or mutator would do without blocking
or applying it.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-interceptors-Phase"><a class="ref-name" href="#bloody_mcp-ext-interceptors-Phase">bloody_mcp.ext.interceptors.Phase</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/ext/interceptors/interceptors.blood#L34" target="_blank" rel="noopener" title="bloody_mcp.ext.interceptors.Phase on GitHub">pkg/bloody_mcp/ext/interceptors/interceptors.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub enum bloody_mcp.ext.interceptors.Phase { Request, Response }
```

Whether an interceptor runs as an operation starts or as it completes.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-interceptors-Severity"><a class="ref-name" href="#bloody_mcp-ext-interceptors-Severity">bloody_mcp.ext.interceptors.Severity</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/ext/interceptors/interceptors.blood#L51" target="_blank" rel="noopener" title="bloody_mcp.ext.interceptors.Severity on GitHub">pkg/bloody_mcp/ext/interceptors/interceptors.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub enum bloody_mcp.ext.interceptors.Severity { Info, Warn, Error }
```

How serious a validator's finding is. Only an error blocks.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-interceptors-Verdict"><a class="ref-name" href="#bloody_mcp-ext-interceptors-Verdict">bloody_mcp.ext.interceptors.Verdict</a><a class="ref-of" href="#of-bloody_mcp-ext-interceptors-Verdict">5 methods</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/ext/interceptors/interceptors.blood#L238" target="_blank" rel="noopener" title="bloody_mcp.ext.interceptors.Verdict on GitHub">pkg/bloody_mcp/ext/interceptors/interceptors.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub enum bloody_mcp.ext.interceptors.Verdict { Checked { valid: bool, severity: std.Option<Severity>, messages: std.Vec<bloody_mcp.ext.interceptors.Interceptor.Message> }, Mutated { payload: str, modified: bool }, Recorded { recorded: bool } }
```

What one interceptor decided.

- `Checked { valid: bool, severity: std.Option<Severity>, messages: std.Vec<bloody_mcp.ext.interceptors.Interceptor.Message> }`: A validator's decision, with what it found.
- `Mutated { payload: str, modified: bool }`: A mutator's payload (JSON text), changed or not.
- `Recorded { recorded: bool }`: A sink accepted the event, or declined it.



<!-- /untrusted -->

<div class="ref-members" id="of-bloody_mcp-ext-interceptors-Verdict">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="bloody_mcp-ext-interceptors-Verdict-fail" data-of="bloody_mcp.ext.interceptors.Verdict"><a class="ref-name" href="#bloody_mcp-ext-interceptors-Verdict-fail">bloody_mcp.ext.interceptors.Verdict.fail</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/ext/interceptors/interceptors.blood#L253" target="_blank" rel="noopener" title="bloody_mcp.ext.interceptors.Verdict.fail on GitHub">pkg/bloody_mcp/ext/interceptors/interceptors.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.ext.interceptors.Verdict.fail(message: str, path: str = "") -> Verdict
```

A validator's blocking failure, explained by `message` at `path` (a JSON path, or empty).



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-interceptors-Verdict-mutated" data-of="bloody_mcp.ext.interceptors.Verdict"><a class="ref-name" href="#bloody_mcp-ext-interceptors-Verdict-mutated">bloody_mcp.ext.interceptors.Verdict.mutated</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/ext/interceptors/interceptors.blood#L263" target="_blank" rel="noopener" title="bloody_mcp.ext.interceptors.Verdict.mutated on GitHub">pkg/bloody_mcp/ext/interceptors/interceptors.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.ext.interceptors.Verdict.mutated(payload: str, modified: bool = true) -> Verdict
```

A mutator's result: `payload` (JSON text) and whether it differs from what it was given.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-interceptors-Verdict-pass" data-of="bloody_mcp.ext.interceptors.Verdict"><a class="ref-name" href="#bloody_mcp-ext-interceptors-Verdict-pass">bloody_mcp.ext.interceptors.Verdict.pass</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/ext/interceptors/interceptors.blood#L248" target="_blank" rel="noopener" title="bloody_mcp.ext.interceptors.Verdict.pass on GitHub">pkg/bloody_mcp/ext/interceptors/interceptors.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.ext.interceptors.Verdict.pass() -> Verdict
```

A validator's pass.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-interceptors-Verdict-recorded" data-of="bloody_mcp.ext.interceptors.Verdict"><a class="ref-name" href="#bloody_mcp-ext-interceptors-Verdict-recorded">bloody_mcp.ext.interceptors.Verdict.recorded</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/ext/interceptors/interceptors.blood#L268" target="_blank" rel="noopener" title="bloody_mcp.ext.interceptors.Verdict.recorded on GitHub">pkg/bloody_mcp/ext/interceptors/interceptors.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.ext.interceptors.Verdict.recorded() -> Verdict
```

A sink's acknowledgment that it accepted the event.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-interceptors-Verdict-warn" data-of="bloody_mcp.ext.interceptors.Verdict"><a class="ref-name" href="#bloody_mcp-ext-interceptors-Verdict-warn">bloody_mcp.ext.interceptors.Verdict.warn</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/ext/interceptors/interceptors.blood#L258" target="_blank" rel="noopener" title="bloody_mcp.ext.interceptors.Verdict.warn on GitHub">pkg/bloody_mcp/ext/interceptors/interceptors.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.ext.interceptors.Verdict.warn(message: str) -> Verdict
```

A validator's warning, which never blocks.



<!-- /untrusted -->

</div>


## Services

<div class="ref-item" id="bloody_mcp-ext-interceptors-Interceptors"><a class="ref-name" href="#bloody_mcp-ext-interceptors-Interceptors">bloody_mcp.ext.interceptors.Interceptors</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/ext/interceptors/interceptors.blood#L273" target="_blank" rel="noopener" title="bloody_mcp.ext.interceptors.Interceptors on GitHub">pkg/bloody_mcp/ext/interceptors/interceptors.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub shareable service bloody_mcp.ext.interceptors.Interceptors
```

The interceptors an interceptor server offers.



<!-- /untrusted -->


## Layers

<div class="ref-item" id="bloody_mcp-ext-interceptors-Enforce"><a class="ref-name" href="#bloody_mcp-ext-interceptors-Enforce">bloody_mcp.ext.interceptors.Enforce</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/ext/interceptors/interceptors.blood#L327" target="_blank" rel="noopener" title="bloody_mcp.ext.interceptors.Enforce on GitHub">pkg/bloody_mcp/ext/interceptors/interceptors.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub layer bloody_mcp.ext.interceptors.Enforce: bloody_mcp.Handler needs { bloody_mcp.Handler, Interceptors, std.Log }
```

Applies `Interceptors` to every request and result of the `bloody_mcp.Handler` below, at any
protocol version. Requests are validated and then mutated, results are mutated and then
validated, and a blocked one is answered with the chain's error. What an
interceptor in audit mode would have done goes to `std.Log`. A request's payload is its `method` and `params`; a result's is the result.
Clients can't see the interceptors unless `Server` offers them too.

```blood
provide { std.tasks.PoolTasks, Weather, Guards, bloody_mcp.ext.interceptors.Enforce } { bloody_mcp.stdio.serve()? }
```



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-interceptors-Server"><a class="ref-name" href="#bloody_mcp-ext-interceptors-Server">bloody_mcp.ext.interceptors.Server</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/ext/interceptors/interceptors.blood#L285" target="_blank" rel="noopener" title="bloody_mcp.ext.interceptors.Server on GitHub">pkg/bloody_mcp/ext/interceptors/interceptors.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub layer bloody_mcp.ext.interceptors.Server: bloody_mcp.Handler needs { bloody_mcp.Handler, Interceptors }
```

Serves `interceptors/list` and `interceptor/invoke` for `Interceptors` above the
`bloody_mcp.Handler` below, and advertises the extension with the events its interceptors cover.



<!-- /untrusted -->


## Functions

<div class="ref-item" id="bloody_mcp-ext-interceptors-discover"><a class="ref-name" href="#bloody_mcp-ext-interceptors-discover">bloody_mcp.ext.interceptors.discover</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/ext/interceptors/interceptors.blood#L698" target="_blank" rel="noopener" title="bloody_mcp.ext.interceptors.discover on GitHub">pkg/bloody_mcp/ext/interceptors/interceptors.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.ext.interceptors.discover<T: ?Discard + bloody_mcp.Transport>(mut c: bloody_mcp.Client<T>, event: Option<str> = .None) -> Vec<Interceptor> needs { bloody_mcp.ClientHandler } fails { jsonrpc.Error, std.sys.IoError }
```

The interceptors server `c` offers, optionally only those hooked on `event`.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-interceptors-dispatch_sinks"><a class="ref-name" href="#bloody_mcp-ext-interceptors-dispatch_sinks">bloody_mcp.ext.interceptors.dispatch_sinks</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/ext/interceptors/interceptors.blood#L723" target="_blank" rel="noopener" title="bloody_mcp.ext.interceptors.dispatch_sinks on GitHub">pkg/bloody_mcp/ext/interceptors/interceptors.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.ext.interceptors.dispatch_sinks<T: ?Discard + bloody_mcp.Transport>(mut c: bloody_mcp.Client<T>, sinks: Vec<Chain.Call>) -> u64 needs { bloody_mcp.ClientHandler }
```

Sends each sink invocation to `c`, ignoring their results and failures. Call it after the
operation the chain guarded has gone ahead.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-interceptors-run"><a class="ref-name" href="#bloody_mcp-ext-interceptors-run">bloody_mcp.ext.interceptors.run</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/ext/interceptors/interceptors.blood#L706" target="_blank" rel="noopener" title="bloody_mcp.ext.interceptors.run on GitHub">pkg/bloody_mcp/ext/interceptors/interceptors.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.ext.interceptors.run<T: ?Discard + bloody_mcp.Transport>(mut c: bloody_mcp.Client<T>, chain: Chain, event: str, phase: Phase, direction: Direction, payload: str) -> Chain.Report needs { bloody_mcp.ClientHandler } fails { std.sys.IoError }
```

Runs `chain` for `event` in `phase`, sending every invocation to the one interceptor
server `c`. A failed invocation is fed to the run, which applies `failOpen`; sinks are left
in the report for `dispatch_sinks`.



<!-- /untrusted -->


## Constants

<div class="ref-item" id="bloody_mcp-ext-interceptors-EXTENSION"><a class="ref-name" href="#bloody_mcp-ext-interceptors-EXTENSION">bloody_mcp.ext.interceptors.EXTENSION</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/ext/interceptors/interceptors.blood#L17" target="_blank" rel="noopener" title="bloody_mcp.ext.interceptors.EXTENSION on GitHub">pkg/bloody_mcp/ext/interceptors/interceptors.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub const bloody_mcp.ext.interceptors.EXTENSION: str
```

The extension identifier.



<!-- /untrusted -->


## Trait implementations

<p class="ref-impls"><code id="bloody_mcp-ext-interceptors-Chain-Eq_for_Call">Eq for bloody_mcp.ext.interceptors.Chain.Call</code> <code id="bloody_mcp-ext-interceptors-Chain-Eq_for_Entry">Eq for bloody_mcp.ext.interceptors.Chain.Entry</code> <code id="bloody_mcp-ext-interceptors-Chain-Eq_for_Error">Eq for bloody_mcp.ext.interceptors.Chain.Error</code> <code id="bloody_mcp-ext-interceptors-Chain-Eq_for_Override">Eq for bloody_mcp.ext.interceptors.Chain.Override</code> <code id="bloody_mcp-ext-interceptors-Chain-Eq_for_Report">Eq for bloody_mcp.ext.interceptors.Chain.Report</code> <code id="bloody_mcp-ext-interceptors-Chain-Show_for_Call">Show for bloody_mcp.ext.interceptors.Chain.Call</code> <code id="bloody_mcp-ext-interceptors-Chain-Show_for_Entry">Show for bloody_mcp.ext.interceptors.Chain.Entry</code> <code id="bloody_mcp-ext-interceptors-Chain-Show_for_Error">Show for bloody_mcp.ext.interceptors.Chain.Error</code> <code id="bloody_mcp-ext-interceptors-Chain-Show_for_Override">Show for bloody_mcp.ext.interceptors.Chain.Override</code> <code id="bloody_mcp-ext-interceptors-Chain-Show_for_Report">Show for bloody_mcp.ext.interceptors.Chain.Report</code> <code id="bloody_mcp-ext-interceptors-Eq_for_Chain">Eq for bloody_mcp.ext.interceptors.Chain</code> <code id="bloody_mcp-ext-interceptors-Eq_for_Direction">Eq for bloody_mcp.ext.interceptors.Direction</code> <code id="bloody_mcp-ext-interceptors-Eq_for_Interceptor">Eq for bloody_mcp.ext.interceptors.Interceptor</code> <code id="bloody_mcp-ext-interceptors-Eq_for_Kind">Eq for bloody_mcp.ext.interceptors.Kind</code> <code id="bloody_mcp-ext-interceptors-Eq_for_Mode">Eq for bloody_mcp.ext.interceptors.Mode</code> <code id="bloody_mcp-ext-interceptors-Eq_for_Phase">Eq for bloody_mcp.ext.interceptors.Phase</code> <code id="bloody_mcp-ext-interceptors-Eq_for_Severity">Eq for bloody_mcp.ext.interceptors.Severity</code> <code id="bloody_mcp-ext-interceptors-Eq_for_Step">Eq for bloody_mcp.ext.interceptors.Step</code> <code id="bloody_mcp-ext-interceptors-Eq_for_Verdict">Eq for bloody_mcp.ext.interceptors.Verdict</code> <code id="bloody_mcp-ext-interceptors-Interceptor-Eq_for_Call">Eq for bloody_mcp.ext.interceptors.Interceptor.Call</code> <code id="bloody_mcp-ext-interceptors-Interceptor-Eq_for_Compat">Eq for bloody_mcp.ext.interceptors.Interceptor.Compat</code> <code id="bloody_mcp-ext-interceptors-Interceptor-Eq_for_Hook">Eq for bloody_mcp.ext.interceptors.Interceptor.Hook</code> <code id="bloody_mcp-ext-interceptors-Interceptor-Eq_for_Message">Eq for bloody_mcp.ext.interceptors.Interceptor.Message</code> <code id="bloody_mcp-ext-interceptors-Interceptor-Eq_for_Page">Eq for bloody_mcp.ext.interceptors.Interceptor.Page</code> <code id="bloody_mcp-ext-interceptors-Interceptor-Eq_for_Result">Eq for bloody_mcp.ext.interceptors.Interceptor.Result</code> <code id="bloody_mcp-ext-interceptors-Interceptor-Json_for_Call">std.Json for bloody_mcp.ext.interceptors.Interceptor.Call</code> <code id="bloody_mcp-ext-interceptors-Interceptor-Json_for_Compat">std.Json for bloody_mcp.ext.interceptors.Interceptor.Compat</code> <code id="bloody_mcp-ext-interceptors-Interceptor-Json_for_Hook">std.Json for bloody_mcp.ext.interceptors.Interceptor.Hook</code> <code id="bloody_mcp-ext-interceptors-Interceptor-Json_for_Message">std.Json for bloody_mcp.ext.interceptors.Interceptor.Message</code> <code id="bloody_mcp-ext-interceptors-Interceptor-Json_for_Page">std.Json for bloody_mcp.ext.interceptors.Interceptor.Page</code> <code id="bloody_mcp-ext-interceptors-Interceptor-Json_for_Result">std.Json for bloody_mcp.ext.interceptors.Interceptor.Result</code> <code id="bloody_mcp-ext-interceptors-Interceptor-Show_for_Call">Show for bloody_mcp.ext.interceptors.Interceptor.Call</code> <code id="bloody_mcp-ext-interceptors-Interceptor-Show_for_Compat">Show for bloody_mcp.ext.interceptors.Interceptor.Compat</code> <code id="bloody_mcp-ext-interceptors-Interceptor-Show_for_Hook">Show for bloody_mcp.ext.interceptors.Interceptor.Hook</code> <code id="bloody_mcp-ext-interceptors-Interceptor-Show_for_Message">Show for bloody_mcp.ext.interceptors.Interceptor.Message</code> <code id="bloody_mcp-ext-interceptors-Interceptor-Show_for_Page">Show for bloody_mcp.ext.interceptors.Interceptor.Page</code> <code id="bloody_mcp-ext-interceptors-Interceptor-Show_for_Result">Show for bloody_mcp.ext.interceptors.Interceptor.Result</code> <code id="bloody_mcp-ext-interceptors-Json_for_Interceptor">std.Json for bloody_mcp.ext.interceptors.Interceptor</code> <code id="bloody_mcp-ext-interceptors-Json_for_Kind">std.Json for bloody_mcp.ext.interceptors.Kind</code> <code id="bloody_mcp-ext-interceptors-Json_for_Mode">std.Json for bloody_mcp.ext.interceptors.Mode</code> <code id="bloody_mcp-ext-interceptors-Json_for_Phase">std.Json for bloody_mcp.ext.interceptors.Phase</code> <code id="bloody_mcp-ext-interceptors-Json_for_Severity">std.Json for bloody_mcp.ext.interceptors.Severity</code> <code id="bloody_mcp-ext-interceptors-Show_for_Chain">Show for bloody_mcp.ext.interceptors.Chain</code> <code id="bloody_mcp-ext-interceptors-Show_for_Direction">Show for bloody_mcp.ext.interceptors.Direction</code> <code id="bloody_mcp-ext-interceptors-Show_for_Interceptor">Show for bloody_mcp.ext.interceptors.Interceptor</code> <code id="bloody_mcp-ext-interceptors-Show_for_Kind">Show for bloody_mcp.ext.interceptors.Kind</code> <code id="bloody_mcp-ext-interceptors-Show_for_Mode">Show for bloody_mcp.ext.interceptors.Mode</code> <code id="bloody_mcp-ext-interceptors-Show_for_Phase">Show for bloody_mcp.ext.interceptors.Phase</code> <code id="bloody_mcp-ext-interceptors-Show_for_Severity">Show for bloody_mcp.ext.interceptors.Severity</code> <code id="bloody_mcp-ext-interceptors-Show_for_Step">Show for bloody_mcp.ext.interceptors.Step</code> <code id="bloody_mcp-ext-interceptors-Show_for_Verdict">Show for bloody_mcp.ext.interceptors.Verdict</code></p>


## Files

| File | Items |
|---|---|
| [pkg/bloody_mcp/ext/interceptors/interceptors.blood](https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/ext/interceptors/interceptors.blood) | 42 |

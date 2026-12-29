---
title: bloody_mcp.ext.events
description: The events extension (unofficial, from a draft SEP that may change), with poll, push and webhook delivery for servers and clients. 66 public items.
---

<!-- untrusted -->

The events extension (unofficial, from a draft SEP that may change), with poll, push and webhook delivery for servers and clients.

<!-- /untrusted -->

```sh
blood pkg add github:dbettin/bloody-mcp --rev 13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f --path pkg/bloody_mcp/ext/events --name bloody_mcp.ext.events
```

## API

Generated with `blood map` and `blood show` from blood 0.0.26. Parameters borrow unless the signature says `mut` or `move`.

<div class="ref-start"></div>

## Structs

<div class="ref-item" id="bloody_mcp-ext-events-Batch"><a class="ref-name" href="#bloody_mcp-ext-events-Batch">bloody_mcp.ext.events.Batch</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/ext/events/events.blood#L75" target="_blank" rel="noopener" title="bloody_mcp.ext.events.Batch on GitHub">pkg/bloody_mcp/ext/events/events.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct bloody_mcp.ext.events.Batch { events: std.Vec<Event>, cursor: std.Option<str>, truncated: bool, has_more: bool, next_poll: std.Option<std.time.Duration> }
```

What one `Source.check` read found.

- `cursor: std.Option<str>`: The position after these events; `.None` for a type without replay.
- `truncated: bool`: Delivery skipped past the requested cursor (a gap).
- `has_more: bool`: More events wait after `cursor`.
- `next_poll: std.Option<std.time.Duration>`: For poll: when the client should poll again.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-events-Buffered"><a class="ref-name" href="#bloody_mcp-ext-events-Buffered">bloody_mcp.ext.events.Buffered</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/ext/events/store.blood#L7" target="_blank" rel="noopener" title="bloody_mcp.ext.events.Buffered on GitHub">pkg/bloody_mcp/ext/events/store.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct bloody_mcp.ext.events.Buffered { event: Event, cursor: str, at_ns: i64 }
```

One emitted event as the buffer holds it, with the cursor just after it.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-events-BufferRead"><a class="ref-name" href="#bloody_mcp-ext-events-BufferRead">bloody_mcp.ext.events.BufferRead</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/ext/events/store.blood#L15" target="_blank" rel="noopener" title="bloody_mcp.ext.events.BufferRead on GitHub">pkg/bloody_mcp/ext/events/store.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct bloody_mcp.ext.events.BufferRead { start: str, entries: std.Vec<Buffered>, truncated: bool }
```

Where a buffer read starts and what follows it, before any subscription filters it.

- `start: str`: The cursor reading starts from.
- `entries: std.Vec<Buffered>`: The events after `start`, oldest first.
- `truncated: bool`: Reading starts later than the cursor asked for.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-events-Descriptor"><a class="ref-name" href="#bloody_mcp-ext-events-Descriptor">bloody_mcp.ext.events.Descriptor</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/ext/events/events_client.blood#L9" target="_blank" rel="noopener" title="bloody_mcp.ext.events.Descriptor on GitHub">pkg/bloody_mcp/ext/events/events_client.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct bloody_mcp.ext.events.Descriptor { name: str, description: str, delivery: std.Vec<str>, input_schema: str, payload_schema: str }
```

One event type as `events/list` describes it.

- `delivery: std.Vec<str>`: The delivery modes offered: `poll`, `push` and `webhook`.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-events-Event"><a class="ref-name" href="#bloody_mcp-ext-events-Event">bloody_mcp.ext.events.Event</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/ext/events/events.blood#L61" target="_blank" rel="noopener" title="bloody_mcp.ext.events.Event on GitHub">pkg/bloody_mcp/ext/events/events.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct bloody_mcp.ext.events.Event { event_id: str, timestamp: str, data: str, meta: str }
```

One event, as `Source.check` returns it or `emit` takes it.

- `event_id: str`: The upstream event's stable ID. A checked event needs one; an emitted event without one gets a random ID.
- `timestamp: str`: When it happened, RFC 3339; empty for now.
- `data: str`: The payload, a JSON object matching the type's `payload_schema`.
- `meta: str`: `_meta` as a JSON object; empty for none.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-events-EventType"><a class="ref-name" href="#bloody_mcp-ext-events-EventType">bloody_mcp.ext.events.EventType</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/ext/events/events.blood#L38" target="_blank" rel="noopener" title="bloody_mcp.ext.events.EventType on GitHub">pkg/bloody_mcp/ext/events/events.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct bloody_mcp.ext.events.EventType { name: str, description: str, input_schema: str, payload_schema: str, emit_only: bool, replay: bool, poll: bool, push: bool, webhook: bool, meta: str }
```

One event type the server offers.

- `input_schema: str`: JSON Schema for subscription arguments. Properties may carry `x-mcp-header`.
- `payload_schema: str`: JSON Schema for each event's `data`, an object.
- `emit_only: bool`: Events come from `emit` and are kept in a buffer, instead of being read through `Source.check`.
- `replay: bool`: For an emit-only type: whether its cursors replay the buffer. Without replay every cursor is `null` and a subscription only sees events emitted after it started.
- `webhook: bool`: Offered only when the store has `webhook_ttl` set.
- `meta: str`: `_meta` as a JSON object; empty for none.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-events-HookInfo"><a class="ref-name" href="#bloody_mcp-ext-events-HookInfo">bloody_mcp.ext.events.HookInfo</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/ext/events/store.blood#L76" target="_blank" rel="noopener" title="bloody_mcp.ext.events.HookInfo on GitHub">pkg/bloody_mcp/ext/events/store.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct bloody_mcp.ext.events.HookInfo { id: str, sub: Subscriber, url: str, secret: str, expires_ns: std.Option<i64>, watched: bool, watermark: std.Option<str>, status: str }
```

A webhook subscription as `Store.hook` reports it.

- `expires_ns: std.Option<i64>`: The subscription's expiry (ns since 1970); `.None` for none.
- `watched: bool`: This process reads and delivers its events.
- `watermark: std.Option<str>`: The safe-to-persist cursor.
- `status: str`: `deliveryStatus` as JSON; empty before any delivery.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-events-Lease"><a class="ref-name" href="#bloody_mcp-ext-events-Lease">bloody_mcp.ext.events.Lease</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/ext/events/store.blood#L26" target="_blank" rel="noopener" title="bloody_mcp.ext.events.Lease on GitHub">pkg/bloody_mcp/ext/events/store.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct bloody_mcp.ext.events.Lease { sub: Subscriber, created: bool, position: std.Option<str>, refused: std.Option<jsonrpc.RpcError> }
```

A poll lease, as `Store.lease` finds or makes it.

- `position: std.Option<str>`: For an emit-only type without replay: the buffer position it has read to.
- `refused: std.Option<jsonrpc.RpcError>`: Why the poll is refused: the lease was ended, or the subscription limit was reached.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-events-ListResult"><a class="ref-name" href="#bloody_mcp-ext-events-ListResult">bloody_mcp.ext.events.ListResult</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/ext/events/events_client.blood#L24" target="_blank" rel="noopener" title="bloody_mcp.ext.events.ListResult on GitHub">pkg/bloody_mcp/ext/events/events_client.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct bloody_mcp.ext.events.ListResult { events: std.Vec<Descriptor>, next_cursor: std.Option<str> }
```

A page of `events/list`.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-events-Occurrence"><a class="ref-name" href="#bloody_mcp-ext-events-Occurrence">bloody_mcp.ext.events.Occurrence</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/ext/events/events_client.blood#L33" target="_blank" rel="noopener" title="bloody_mcp.ext.events.Occurrence on GitHub">pkg/bloody_mcp/ext/events/events_client.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct bloody_mcp.ext.events.Occurrence { event_id: str, name: str, timestamp: str, data: str, cursor: std.Option<str> }
```

One delivered event.

- `cursor: std.Option<str>`: The position after this event; `.None` for a type without replay.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-events-Options"><a class="ref-name" href="#bloody_mcp-ext-events-Options">bloody_mcp.ext.events.Options</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/ext/events/events.blood#L129" target="_blank" rel="noopener" title="bloody_mcp.ext.events.Options on GitHub">pkg/bloody_mcp/ext/events/events.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct bloody_mcp.ext.events.Options { list_changed: bool, page_size: u64, heartbeat: std.time.Duration, check_interval: std.time.Duration, next_poll: std.time.Duration, poll_lease: std.time.Duration, webhook_ttl: std.Option<std.time.Duration>, retry_delays: std.Vec<std.time.Duration>, max_subscriptions: u64, max_subscriptions_per_principal: u64, buffer_events: u64, buffer_age: std.time.Duration, default_principal: std.Option<str>, trusted_origins: std.Vec<str> }
```

How an `Store` serves events.

- `list_changed: bool`: Announce `notifications/events/list_changed` on `subscriptions/listen` streams.
- `page_size: u64`: Event types per `events/list` page.
- `heartbeat: std.time.Duration`: The longest push heartbeat granted, and the grant when the client suggests none.
- `check_interval: std.time.Duration`: How often push streams and webhook subscriptions read new events.
- `next_poll: std.time.Duration`: The `nextPollMs` sent when the source gives none.
- `poll_lease: std.time.Duration`: How long a poll subscription lives after its last poll.
- `webhook_ttl: std.Option<std.time.Duration>`: The longest webhook TTL granted; `.None` turns webhook delivery off.
- `retry_delays: std.Vec<std.time.Duration>`: The waits between attempts of a failed webhook POST; its length bounds the retries.
- `max_subscriptions: u64`: The most subscriptions held at once, across modes.
- `max_subscriptions_per_principal: u64`: The most subscriptions one principal holds at once, across modes.
- `buffer_events: u64`: How many emitted events of each type, and for how long, the buffer keeps.
- `default_principal: std.Option<str>`: The principal of a request without a verified token; `.None` leaves it without one, which rules out webhooks.
- `trusted_origins: std.Vec<str>`: Callback origins (such as `http://127.0.0.1:9000`) allowed past the https and routability checks.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-events-Poller"><a class="ref-name" href="#bloody_mcp-ext-events-Poller">bloody_mcp.ext.events.Poller</a><a class="ref-of" href="#of-bloody_mcp-ext-events-Poller">1 method</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/ext/events/events_client.blood#L101" target="_blank" rel="noopener" title="bloody_mcp.ext.events.Poller on GitHub">pkg/bloody_mcp/ext/events/events_client.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct bloody_mcp.ext.events.Poller { name: str, arguments: str, cursor: std.Option<str>, floor: std.time.Duration, max_age: std.Option<std.time.Duration> }
```

A poll subscription: the cursor to send next, kept across polls.

- `arguments: str`: A JSON object.
- `floor: std.time.Duration`: The shortest wait between polls, whatever the server asks for.



<!-- /untrusted -->

<div class="ref-members" id="of-bloody_mcp-ext-events-Poller">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="bloody_mcp-ext-events-Poller-poll" data-of="bloody_mcp.ext.events.Poller"><a class="ref-name" href="#bloody_mcp-ext-events-Poller-poll">bloody_mcp.ext.events.Poller.poll</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/ext/events/events_client.blood#L123" target="_blank" rel="noopener" title="bloody_mcp.ext.events.Poller.poll on GitHub">pkg/bloody_mcp/ext/events/events_client.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.ext.events.Poller.poll(mut p: Poller, mut c: bloody_mcp.http.Client) -> PollStep needs { http.Tls, std.sys.Net, std.sys.Poll, std.sys.Clock, http.HostLookup, std.sys.Random, bloody_mcp.ClientHandler } fails { jsonrpc.Error, http.ClientError }
```

Polls once and keeps the returned cursor, `null` included. The wait is zero when more events
wait and the poll made progress, else `nextPollMs`, never below `floor`.



<!-- /untrusted -->

</div>

<div class="ref-item" id="bloody_mcp-ext-events-PollResult"><a class="ref-name" href="#bloody_mcp-ext-events-PollResult">bloody_mcp.ext.events.PollResult</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/ext/events/events_client.blood#L46" target="_blank" rel="noopener" title="bloody_mcp.ext.events.PollResult on GitHub">pkg/bloody_mcp/ext/events/events_client.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct bloody_mcp.ext.events.PollResult { events: std.Vec<Occurrence>, cursor: std.Option<str>, truncated: bool, has_more: bool, next_poll_ms: std.Option<u64> }
```

The answer to `events/poll`.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-events-PollStep"><a class="ref-name" href="#bloody_mcp-ext-events-PollStep">bloody_mcp.ext.events.PollStep</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/ext/events/events_client.blood#L113" target="_blank" rel="noopener" title="bloody_mcp.ext.events.PollStep on GitHub">pkg/bloody_mcp/ext/events/events_client.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct bloody_mcp.ext.events.PollStep { events: std.Vec<Occurrence>, truncated: bool, wait: std.time.Duration }
```

What one `Poller.poll` found.

- `truncated: bool`: Events may have been missed before these.
- `wait: std.time.Duration`: How long to wait before polling again.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-events-ReadDone"><a class="ref-name" href="#bloody_mcp-ext-events-ReadDone">bloody_mcp.ext.events.ReadDone</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/ext/events/store.blood#L64" target="_blank" rel="noopener" title="bloody_mcp.ext.events.ReadDone on GitHub">pkg/bloody_mcp/ext/events/store.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct bloody_mcp.ext.events.ReadDone { messages: std.Vec<str>, position: std.Option<str>, more: bool, skipping: bool, ended: std.Option<jsonrpc.RpcError> }
```

What a read produced for a stream or webhook: messages or bodies to send, and the position
after them.

- `more: bool`: The next read should follow at once.
- `ended: std.Option<jsonrpc.RpcError>`: Ends the subscription with this error.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-events-Send"><a class="ref-name" href="#bloody_mcp-ext-events-Send">bloody_mcp.ext.events.Send</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/ext/events/store.blood#L93" target="_blank" rel="noopener" title="bloody_mcp.ext.events.Send on GitHub">pkg/bloody_mcp/ext/events/store.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct bloody_mcp.ext.events.Send { hook: str, url: str, secrets: std.Vec<str>, webhook_id: str, body: str, attempt: u64 }
```

One webhook POST due now.

- `secrets: std.Vec<str>`: Secrets to sign with: the current one, then one being rotated out.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-events-Streamer"><a class="ref-name" href="#bloody_mcp-ext-events-Streamer">bloody_mcp.ext.events.Streamer</a><a class="ref-of" href="#of-bloody_mcp-ext-events-Streamer">1 method</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/ext/events/events_client.blood#L135" target="_blank" rel="noopener" title="bloody_mcp.ext.events.Streamer on GitHub">pkg/bloody_mcp/ext/events/events_client.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct bloody_mcp.ext.events.Streamer { name: str, arguments: str, cursor: std.Option<str>, heartbeat: std.Option<std.time.Duration>, max_age: std.Option<std.time.Duration> }
```

A push subscription: the cursor to reopen `events/stream` from, kept across streams.

- `arguments: str`: A JSON object.
- `heartbeat: std.Option<std.time.Duration>`: The heartbeat interval to suggest; `.None` leaves it to the server.



<!-- /untrusted -->

<div class="ref-members" id="of-bloody_mcp-ext-events-Streamer">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="bloody_mcp-ext-events-Streamer-stream" data-of="bloody_mcp.ext.events.Streamer"><a class="ref-name" href="#bloody_mcp-ext-events-Streamer-stream">bloody_mcp.ext.events.Streamer.stream</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/ext/events/events_client.blood#L168" target="_blank" rel="noopener" title="bloody_mcp.ext.events.Streamer.stream on GitHub">pkg/bloody_mcp/ext/events/events_client.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.ext.events.Streamer.stream(mut p: Streamer, mut c: bloody_mcp.http.Client, on_message: StreamMessage -> bool) -> bloody_mcp.http.StreamEnd needs { http.Tls, std.sys.Net, std.sys.Poll, std.sys.Clock, http.HostLookup, std.sys.Random, bloody_mcp.ClientHandler, std.tasks.Tasks } fails { jsonrpc.Error, http.ClientError }
```

Opens `events/stream` from the cursor and passes its messages to `on_message` until the
server ends the stream, `on_message` returns `false`, or the stream goes quiet for three
heartbeat intervals: the server's grant, or, without one, the observed spacing of its
heartbeats. Keeps the cursor from every frame, so calling it again resumes. A
`notifications/events/terminated` fails with its error.



<!-- /untrusted -->

</div>

<div class="ref-item" id="bloody_mcp-ext-events-StreamRead"><a class="ref-name" href="#bloody_mcp-ext-events-StreamRead">bloody_mcp.ext.events.StreamRead</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/ext/events/store.blood#L48" target="_blank" rel="noopener" title="bloody_mcp.ext.events.StreamRead on GitHub">pkg/bloody_mcp/ext/events/store.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct bloody_mcp.ext.events.StreamRead { sub: Subscriber, request_id: str, position: std.Option<str>, floor_ns: std.Option<i64>, skipping: bool, grant: std.time.Duration }
```

A subscription whose next read is due: a push stream's or a webhook's.

- `request_id: str`: The JSON-RPC ID of the `events/stream` request, as JSON; empty for a webhook.
- `floor_ns: std.Option<i64>`: Events before this time (ns) are skipped, for a replay bounded by `maxAgeMs`.
- `skipping: bool`: The read continues a run of truncated pages the subscriber was already told of.
- `grant: std.time.Duration`: A push stream's granted heartbeat.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-events-StreamTurn"><a class="ref-name" href="#bloody_mcp-ext-events-StreamTurn">bloody_mcp.ext.events.StreamTurn</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/ext/events/store.blood#L37" target="_blank" rel="noopener" title="bloody_mcp.ext.events.StreamTurn on GitHub">pkg/bloody_mcp/ext/events/store.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct bloody_mcp.ext.events.StreamTurn { messages: std.Vec<str>, done: bool, read: std.Option<StreamRead> }
```

What a push stream does next, from `Store.stream_turn`.

- `messages: std.Vec<str>`: Messages to send now.
- `done: bool`: The stream ended after `messages`.
- `read: std.Option<StreamRead>`: A read is due from this position.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-events-Subscriber"><a class="ref-name" href="#bloody_mcp-ext-events-Subscriber">bloody_mcp.ext.events.Subscriber</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/ext/events/events.blood#L89" target="_blank" rel="noopener" title="bloody_mcp.ext.events.Subscriber on GitHub">pkg/bloody_mcp/ext/events/events.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct bloody_mcp.ext.events.Subscriber { name: str, id: str, principal: str, mode: str, arguments: str, max_events: u64, max_age: std.Option<std.time.Duration> }
```

One subscription, as the hooks of `Source` see it.

- `id: str`: Stable for the subscription's life: per poll lease, push stream, or webhook `id`.
- `principal: str`: Who subscribed; empty for an unauthenticated poll or push caller.
- `mode: str`: `poll`, `push` or `webhook`.
- `arguments: str`: The subscription arguments, a JSON object.
- `max_events: u64`: The most events one read should return.
- `max_age: std.Option<std.time.Duration>`: Skip events older than this, when replaying from a cursor.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-events-SubscribeResult"><a class="ref-name" href="#bloody_mcp-ext-events-SubscribeResult">bloody_mcp.ext.events.SubscribeResult</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/ext/events/events_client.blood#L57" target="_blank" rel="noopener" title="bloody_mcp.ext.events.SubscribeResult on GitHub">pkg/bloody_mcp/ext/events/events_client.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct bloody_mcp.ext.events.SubscribeResult { id: str, refresh_before: std.Option<str>, cursor: std.Option<str>, truncated: bool }
```

The answer to `events/subscribe`.

- `refresh_before: std.Option<str>`: RFC 3339; `.None` for a subscription without expiry.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-events-WebhookDelivery"><a class="ref-name" href="#bloody_mcp-ext-events-WebhookDelivery">bloody_mcp.ext.events.WebhookDelivery</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/ext/events/events_client.blood#L261" target="_blank" rel="noopener" title="bloody_mcp.ext.events.WebhookDelivery on GitHub">pkg/bloody_mcp/ext/events/events_client.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct bloody_mcp.ext.events.WebhookDelivery { kind: str, subscription_id: str, body: str, duplicate: bool, answer: str }
```

A webhook POST that passed `WebhookReceiver.receive`.

- `kind: str`: `event`, or the control envelope's `type`: `gap`, `terminated` or `verification`.
- `subscription_id: str`: The `X-MCP-Subscription-Id` header.
- `body: str`: The body: an event occurrence or a control envelope.
- `duplicate: bool`: The `webhook-id` was seen before; answer `2xx` and skip it.
- `answer: str`: For a verification: the JSON body to answer with.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-events-WebhookReceiver"><a class="ref-name" href="#bloody_mcp-ext-events-WebhookReceiver">bloody_mcp.ext.events.WebhookReceiver</a><a class="ref-of" href="#of-bloody_mcp-ext-events-WebhookReceiver">1 method</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/ext/events/events_client.blood#L276" target="_blank" rel="noopener" title="bloody_mcp.ext.events.WebhookReceiver on GitHub">pkg/bloody_mcp/ext/events/events_client.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct bloody_mcp.ext.events.WebhookReceiver { secrets: std.Vec<str>, tolerance_s: i64, seen: std.Vec<str> }
```

Checks webhook POSTs for a callback URL against the secrets registered for it.

- `tolerance_s: i64`: How old a `webhook-timestamp` may be, in seconds.
- `seen: std.Vec<str>`: Recent `webhook-id`s, for dropping retries already processed.



<!-- /untrusted -->

<div class="ref-members" id="of-bloody_mcp-ext-events-WebhookReceiver">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="bloody_mcp-ext-events-WebhookReceiver-receive" data-of="bloody_mcp.ext.events.WebhookReceiver"><a class="ref-name" href="#bloody_mcp-ext-events-WebhookReceiver-receive">bloody_mcp.ext.events.WebhookReceiver.receive</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/ext/events/events_client.blood#L287" target="_blank" rel="noopener" title="bloody_mcp.ext.events.WebhookReceiver.receive on GitHub">pkg/bloody_mcp/ext/events/events_client.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.ext.events.WebhookReceiver.receive(mut r: WebhookReceiver, headers: Vec<(str, str)>, body: str) -> Result<WebhookDelivery, str> needs { std.sys.Clock }
```

Verifies a POST's `webhook-signature` over `webhook-id`, `webhook-timestamp` and `body`
before anything else, then its timestamp, and reads its kind. `headers` names are matched
without case. Returns why it was refused, for a `401` answer.



<!-- /untrusted -->

</div>

<div class="ref-item" id="bloody_mcp-ext-events-WebhookReply"><a class="ref-name" href="#bloody_mcp-ext-events-WebhookReply">bloody_mcp.ext.events.WebhookReply</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/ext/events/webhook.blood#L78" target="_blank" rel="noopener" title="bloody_mcp.ext.events.WebhookReply on GitHub">pkg/bloody_mcp/ext/events/webhook.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct bloody_mcp.ext.events.WebhookReply { status: u16, body: str, error: str }
```

The answer to a webhook POST.

- `status: u16`: The HTTP status; 0 when there was no answer.
- `body: str`: The start of the response body.
- `error: str`: Without an answer: `connection_refused`, `timeout` or `tls_error`.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-events-WebhookSubscription"><a class="ref-name" href="#bloody_mcp-ext-events-WebhookSubscription">bloody_mcp.ext.events.WebhookSubscription</a><a class="ref-of" href="#of-bloody_mcp-ext-events-WebhookSubscription">2 methods</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/ext/events/events_client.blood#L217" target="_blank" rel="noopener" title="bloody_mcp.ext.events.WebhookSubscription on GitHub">pkg/bloody_mcp/ext/events/events_client.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct bloody_mcp.ext.events.WebhookSubscription { name: str, arguments: str, url: str, secret: str, cursor: std.Option<str>, ttl: std.Option<std.time.Duration>, id: str, refresh_before_ns: std.Option<i64> }
```

A webhook subscription: its key (name, arguments and callback URL), its secret, and what
the last `events/subscribe` granted.

- `arguments: str`: A JSON object.
- `secret: str`: A Standard Webhooks secret, `whsec_` and base64; see `new_webhook_secret`.
- `ttl: std.Option<std.time.Duration>`: The TTL to suggest; `.None` asks for no expiry.
- `id: str`: The subscription's ID, from the last subscribe.
- `refresh_before_ns: std.Option<i64>`: When the grant expires, wall-clock nanoseconds; `.None` for no expiry.



<!-- /untrusted -->

<div class="ref-members" id="of-bloody_mcp-ext-events-WebhookSubscription">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="bloody_mcp-ext-events-WebhookSubscription-subscribe" data-of="bloody_mcp.ext.events.WebhookSubscription"><a class="ref-name" href="#bloody_mcp-ext-events-WebhookSubscription-subscribe">bloody_mcp.ext.events.WebhookSubscription.subscribe</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/ext/events/events_client.blood#L236" target="_blank" rel="noopener" title="bloody_mcp.ext.events.WebhookSubscription.subscribe on GitHub">pkg/bloody_mcp/ext/events/events_client.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.ext.events.WebhookSubscription.subscribe(mut w: WebhookSubscription, mut c: bloody_mcp.http.Client) -> Option<std.time.Duration> needs { http.Tls, std.sys.Net, std.sys.Poll, std.sys.Clock, http.HostLookup, std.sys.Random, bloody_mcp.ClientHandler } fails { jsonrpc.Error, http.ClientError }
```

Calls `events/subscribe`, first to create the subscription and then to refresh it before it
expires, with the same key and the stored cursor. Returns how long to wait before
refreshing: half the time left on the grant, or `.None` for no expiry.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-events-WebhookSubscription-unsubscribe" data-of="bloody_mcp.ext.events.WebhookSubscription"><a class="ref-name" href="#bloody_mcp-ext-events-WebhookSubscription-unsubscribe">bloody_mcp.ext.events.WebhookSubscription.unsubscribe</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/ext/events/events_client.blood#L254" target="_blank" rel="noopener" title="bloody_mcp.ext.events.WebhookSubscription.unsubscribe on GitHub">pkg/bloody_mcp/ext/events/events_client.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.ext.events.WebhookSubscription.unsubscribe(w: WebhookSubscription, mut c: bloody_mcp.http.Client) needs { http.Tls, std.sys.Net, std.sys.Poll, std.sys.Clock, http.HostLookup, std.sys.Random, bloody_mcp.ClientHandler } fails { jsonrpc.Error, http.ClientError }
```

Calls `events/unsubscribe` with the subscription's key.



<!-- /untrusted -->

</div>


## Enums

<div class="ref-item" id="bloody_mcp-ext-events-StreamMessage"><a class="ref-name" href="#bloody_mcp-ext-events-StreamMessage">bloody_mcp.ext.events.StreamMessage</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/ext/events/events_client.blood#L147" target="_blank" rel="noopener" title="bloody_mcp.ext.events.StreamMessage on GitHub">pkg/bloody_mcp/ext/events/events_client.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub enum bloody_mcp.ext.events.StreamMessage { Active { truncated: bool }, Event { event: Occurrence }, Heartbeat, Error { error: str } }
```

One message on an `events/stream`, as `Streamer.stream` passes it on.

- `Active { truncated: bool }`: The stream is open; `truncated` reports a gap before the cursor.
- `Heartbeat`: Nothing to deliver; the cursor moved to the heartbeat's.
- `Error { error: str }`: A recoverable failure; the subscription stays open.



<!-- /untrusted -->


## Services

<div class="ref-item" id="bloody_mcp-ext-events-Source"><a class="ref-name" href="#bloody_mcp-ext-events-Source">bloody_mcp.ext.events.Source</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/ext/events/events.blood#L107" target="_blank" rel="noopener" title="bloody_mcp.ext.events.Source on GitHub">pkg/bloody_mcp/ext/events/events.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub shareable service bloody_mcp.ext.events.Source
```

Where events come from. Implement it in a layer; a server with only emit-only types can use
`Source.None`. A layer may only use `shareable` services.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-events-Store"><a class="ref-name" href="#bloody_mcp-ext-events-Store">bloody_mcp.ext.events.Store</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/ext/events/store.blood#L104" target="_blank" rel="noopener" title="bloody_mcp.ext.events.Store on GitHub">pkg/bloody_mcp/ext/events/store.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub shareable service bloody_mcp.ext.events.Store
```

Events, subscriptions and webhook deliveries, for the server's lifetime.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-events-WebhookSender"><a class="ref-name" href="#bloody_mcp-ext-events-WebhookSender">bloody_mcp.ext.events.WebhookSender</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/ext/events/webhook.blood#L89" target="_blank" rel="noopener" title="bloody_mcp.ext.events.WebhookSender on GitHub">pkg/bloody_mcp/ext/events/webhook.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub service bloody_mcp.ext.events.WebhookSender
```

Sends webhook POSTs. `trusted` lifts the https and routability checks, for an origin the
store trusts.



<!-- /untrusted -->


## Layers

<div class="ref-item" id="bloody_mcp-ext-events-Hooks"><a class="ref-name" href="#bloody_mcp-ext-events-Hooks">bloody_mcp.ext.events.Hooks</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/ext/events/push.blood#L173" target="_blank" rel="noopener" title="bloody_mcp.ext.events.Hooks on GitHub">pkg/bloody_mcp/ext/events/push.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub layer bloody_mcp.ext.events.Hooks: bloody_mcp.http.Hooks needs { Store, Source, std.sys.Clock }
```

Serves push streams to `bloody_mcp.http.Endpoint`, and the input schemas of event types for its
`Mcp-Param-*` checks. Provide it as `bloody_mcp.http.Hooks` next to the endpoint.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-events-Source-None"><a class="ref-name" href="#bloody_mcp-ext-events-Source-None">bloody_mcp.ext.events.Source.None</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/ext/events/events.blood#L125" target="_blank" rel="noopener" title="bloody_mcp.ext.events.Source.None on GitHub">pkg/bloody_mcp/ext/events/events.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub layer bloody_mcp.ext.events.Source.None: Source
```



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-events-Store-Memory"><a class="ref-name" href="#bloody_mcp-ext-events-Store-Memory">bloody_mcp.ext.events.Store.Memory</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/ext/events/store.blood#L259" target="_blank" rel="noopener" title="bloody_mcp.ext.events.Store.Memory on GitHub">pkg/bloody_mcp/ext/events/store.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub layer bloody_mcp.ext.events.Store.Memory(options: Options): Store needs { std.sys.Clock, std.sys.Random }
```

Everything in memory. Webhook subscriptions are kept for their TTL, so grant short TTLs:
clients subscribe again after a real restart.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-events-WebhookSender-Http"><a class="ref-name" href="#bloody_mcp-ext-events-WebhookSender-Http">bloody_mcp.ext.events.WebhookSender.Http</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/ext/events/webhook.blood#L95" target="_blank" rel="noopener" title="bloody_mcp.ext.events.WebhookSender.Http on GitHub">pkg/bloody_mcp/ext/events/webhook.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub layer bloody_mcp.ext.events.WebhookSender.Http: WebhookSender needs { http.Tls, std.sys.Net, std.sys.Poll, std.sys.Clock, http.HostLookup }
```

POSTs with `http`, refusing non-global addresses (resolved and checked at every send) and
cleartext unless `trusted`, following no redirects, and giving up after five seconds.



<!-- /untrusted -->


## Functions

<div class="ref-item" id="bloody_mcp-ext-events-announces_changes"><a class="ref-name" href="#bloody_mcp-ext-events-announces_changes">bloody_mcp.ext.events.announces_changes</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/ext/events/events_client.blood#L72" target="_blank" rel="noopener" title="bloody_mcp.ext.events.announces_changes on GitHub">pkg/bloody_mcp/ext/events/events_client.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.ext.events.announces_changes(capabilities: bloody_mcp.ServerCapabilities) -> bool
```

Whether the server announces `notifications/events/list_changed`.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-events-capability"><a class="ref-name" href="#bloody_mcp-ext-events-capability">bloody_mcp.ext.events.capability</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/ext/events/requests.blood#L43" target="_blank" rel="noopener" title="bloody_mcp.ext.events.capability on GitHub">pkg/bloody_mcp/ext/events/requests.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.ext.events.capability() -> str needs { Store }
```

The extension's settings for `capabilities.extensions`.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-events-emit"><a class="ref-name" href="#bloody_mcp-ext-events-emit">bloody_mcp.ext.events.emit</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/ext/events/requests.blood#L72" target="_blank" rel="noopener" title="bloody_mcp.ext.events.emit on GitHub">pkg/bloody_mcp/ext/events/requests.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.ext.events.emit(name: str, event: Event) needs { Store, std.sys.Clock, std.sys.Random }
```

Buffers an event of the emit-only type `name` for its subscriptions. An empty `event_id`
gets a random one, an empty `timestamp` the current time.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-events-ends_subscription"><a class="ref-name" href="#bloody_mcp-ext-events-ends_subscription">bloody_mcp.ext.events.ends_subscription</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/ext/events/events.blood#L32" target="_blank" rel="noopener" title="bloody_mcp.ext.events.ends_subscription on GitHub">pkg/bloody_mcp/ext/events/events.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.ext.events.ends_subscription(e: jsonrpc.RpcError) -> bool
```

Whether an error from `Source.check` ends the subscription rather than being reported
and retried: `NotFound`, `Forbidden` and `Unsupported`.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-events-error"><a class="ref-name" href="#bloody_mcp-ext-events-error">bloody_mcp.ext.events.error</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/ext/events/events.blood#L26" target="_blank" rel="noopener" title="bloody_mcp.ext.events.error on GitHub">pkg/bloody_mcp/ext/events/events.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.ext.events.error(code: i32, message: str, data: str = "") -> jsonrpc.RpcError
```

An events error with `code` and `data`, a JSON object (empty for none).



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-events-list"><a class="ref-name" href="#bloody_mcp-ext-events-list">bloody_mcp.ext.events.list</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/ext/events/events_client.blood#L78" target="_blank" rel="noopener" title="bloody_mcp.ext.events.list on GitHub">pkg/bloody_mcp/ext/events/events_client.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.ext.events.list(mut c: bloody_mcp.http.Client) -> Vec<Descriptor> needs { http.Tls, std.sys.Net, std.sys.Poll, std.sys.Clock, http.HostLookup, std.sys.Random, bloody_mcp.ClientHandler } fails { jsonrpc.Error, http.ClientError }
```

Every event type the server lists, following the cursor.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-events-new_webhook_secret"><a class="ref-name" href="#bloody_mcp-ext-events-new_webhook_secret">bloody_mcp.ext.events.new_webhook_secret</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/ext/events/webhook.blood#L43" target="_blank" rel="noopener" title="bloody_mcp.ext.events.new_webhook_secret on GitHub">pkg/bloody_mcp/ext/events/webhook.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.ext.events.new_webhook_secret() -> str needs { std.sys.Random }
```

A new Standard Webhooks secret: `whsec_` and base64 of 32 random bytes.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-events-offered"><a class="ref-name" href="#bloody_mcp-ext-events-offered">bloody_mcp.ext.events.offered</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/ext/events/events_client.blood#L67" target="_blank" rel="noopener" title="bloody_mcp.ext.events.offered on GitHub">pkg/bloody_mcp/ext/events/events_client.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.ext.events.offered(capabilities: bloody_mcp.ServerCapabilities) -> bool
```

Whether the server's capabilities declare the events extension. A client must not send
`events/*` requests otherwise.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-events-post_webhook"><a class="ref-name" href="#bloody_mcp-ext-events-post_webhook">bloody_mcp.ext.events.post_webhook</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/ext/events/webhook.blood#L102" target="_blank" rel="noopener" title="bloody_mcp.ext.events.post_webhook on GitHub">pkg/bloody_mcp/ext/events/webhook.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.ext.events.post_webhook(url: str, headers: Vec<(str, str)>, body: str, trusted: bool) -> WebhookReply needs { http.Tls, std.sys.Net, std.sys.Poll, std.sys.Clock, http.HostLookup }
```

One webhook POST as `WebhookSender.Http` sends it.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-events-register"><a class="ref-name" href="#bloody_mcp-ext-events-register">bloody_mcp.ext.events.register</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/ext/events/requests.blood#L49" target="_blank" rel="noopener" title="bloody_mcp.ext.events.register on GitHub">pkg/bloody_mcp/ext/events/requests.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.ext.events.register(t: EventType, mut ctx: bloody_mcp.Context) needs { Store, Source }
```

Adds or replaces an event type, ending the subscriptions of a replaced type whose schemas
changed, and tells listening clients through `ctx`.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-events-remove"><a class="ref-name" href="#bloody_mcp-ext-events-remove">bloody_mcp.ext.events.remove</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/ext/events/requests.blood#L60" target="_blank" rel="noopener" title="bloody_mcp.ext.events.remove on GitHub">pkg/bloody_mcp/ext/events/requests.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.ext.events.remove(name: str, mut ctx: bloody_mcp.Context) needs { Store, Source }
```

Removes an event type, ending its subscriptions with `NotFound`.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-events-request"><a class="ref-name" href="#bloody_mcp-ext-events-request">bloody_mcp.ext.events.request</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/ext/events/requests.blood#L20" target="_blank" rel="noopener" title="bloody_mcp.ext.events.request on GitHub">pkg/bloody_mcp/ext/events/requests.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.ext.events.request(method: str, params: str, mut ctx: bloody_mcp.Context) -> Option<str> needs { Store, Source, std.sys.Clock, std.sys.Random } fails { jsonrpc.RpcError }
```

Answers `events/list`, `events/poll`, `events/stream`, `events/subscribe` and
`events/unsubscribe`; `.None` for any other method. Call it from
`bloody_mcp.Handler.extension_request`. `events/stream` answers with a stream through
`ctx.stream`, so serve `Hooks` as the endpoint's `bloody_mcp.http.Hooks`; webhook
verification and delivery need `run_workers` running.

The principal is the verified token's client ID, or `default_principal` from the store's
options.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-events-request_as"><a class="ref-name" href="#bloody_mcp-ext-events-request_as">bloody_mcp.ext.events.request_as</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/ext/events/requests.blood#L25" target="_blank" rel="noopener" title="bloody_mcp.ext.events.request_as on GitHub">pkg/bloody_mcp/ext/events/requests.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.ext.events.request_as(method: str, params: str, mut ctx: bloody_mcp.Context, principal: str) -> Option<str> needs { Store, Source, std.sys.Clock, std.sys.Random } fails { jsonrpc.RpcError }
```

Like `request` for a request made by `principal` (empty for none).



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-events-run_workers"><a class="ref-name" href="#bloody_mcp-ext-events-run_workers">bloody_mcp.ext.events.run_workers</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/ext/events/webhook.blood#L247" target="_blank" rel="noopener" title="bloody_mcp.ext.events.run_workers on GitHub">pkg/bloody_mcp/ext/events/webhook.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.ext.events.run_workers() needs { Store, Source, WebhookSender, std.sys.Clock, std.tasks.Tasks }
```

Reads events for webhook subscriptions and POSTs them, retrying failures, until the store
closes. It also sends the verification POSTs `events/subscribe` waits for, and runs
`on_unsubscribe` for expired subscriptions. Fork it next to the server with its own
sender, and close the store when the server stops:

    scope {
        let worker = fork {
            provide { bloody_mcp.http.Plain, bloody_mcp.ext.events.WebhookSender.Http } { bloody_mcp.ext.events.run_workers() }
        }
        defer { bloody_mcp.ext.events.Store.close(); worker.join_ok() }
        bloody_mcp.http.serve(port)?
    }



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-events-terminate"><a class="ref-name" href="#bloody_mcp-ext-events-terminate">bloody_mcp.ext.events.terminate</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/ext/events/requests.blood#L66" target="_blank" rel="noopener" title="bloody_mcp.ext.events.terminate on GitHub">pkg/bloody_mcp/ext/events/requests.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.ext.events.terminate(name: str, error: jsonrpc.RpcError, id: Option<str> = .None) needs { Store, Source }
```

Ends every subscription to `name`, or only subscription `id`, with `error`.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-events-update"><a class="ref-name" href="#bloody_mcp-ext-events-update">bloody_mcp.ext.events.update</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/ext/events/requests.blood#L55" target="_blank" rel="noopener" title="bloody_mcp.ext.events.update on GitHub">pkg/bloody_mcp/ext/events/requests.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.ext.events.update(t: EventType, mut ctx: bloody_mcp.Context) needs { Store }
```

Changes an event type in place without ending its subscriptions, for an additive change.



<!-- /untrusted -->


## Constants

<div class="ref-item" id="bloody_mcp-ext-events-DEFAULT_HEARTBEAT"><a class="ref-name" href="#bloody_mcp-ext-events-DEFAULT_HEARTBEAT">bloody_mcp.ext.events.DEFAULT_HEARTBEAT</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/ext/events/events_client.blood#L158" target="_blank" rel="noopener" title="bloody_mcp.ext.events.DEFAULT_HEARTBEAT on GitHub">pkg/bloody_mcp/ext/events/events_client.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub const bloody_mcp.ext.events.DEFAULT_HEARTBEAT: std.time.Duration
```

How long a push stream may stay silent without any heartbeat grant or observed interval.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-events-ERR_CALLBACK_ENDPOINT"><a class="ref-name" href="#bloody_mcp-ext-events-ERR_CALLBACK_ENDPOINT">bloody_mcp.ext.events.ERR_CALLBACK_ENDPOINT</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/ext/events/events.blood#L23" target="_blank" rel="noopener" title="bloody_mcp.ext.events.ERR_CALLBACK_ENDPOINT on GitHub">pkg/bloody_mcp/ext/events/events.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub const bloody_mcp.ext.events.ERR_CALLBACK_ENDPOINT: i32
```

`CallbackEndpointError`: a webhook callback failed verification or could not be reached.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-events-ERR_FORBIDDEN"><a class="ref-name" href="#bloody_mcp-ext-events-ERR_FORBIDDEN">bloody_mcp.ext.events.ERR_FORBIDDEN</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/ext/events/events.blood#L17" target="_blank" rel="noopener" title="bloody_mcp.ext.events.ERR_FORBIDDEN on GitHub">pkg/bloody_mcp/ext/events/events.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub const bloody_mcp.ext.events.ERR_FORBIDDEN: i32
```

`Forbidden`: the principal may not subscribe, or lost access.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-events-ERR_NOT_FOUND"><a class="ref-name" href="#bloody_mcp-ext-events-ERR_NOT_FOUND">bloody_mcp.ext.events.ERR_NOT_FOUND</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/ext/events/events.blood#L15" target="_blank" rel="noopener" title="bloody_mcp.ext.events.ERR_NOT_FOUND on GitHub">pkg/bloody_mcp/ext/events/events.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub const bloody_mcp.ext.events.ERR_NOT_FOUND: i32
```

`NotFound`: no such event type, or no such webhook subscription.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-events-ERR_RESOURCE_EXHAUSTED"><a class="ref-name" href="#bloody_mcp-ext-events-ERR_RESOURCE_EXHAUSTED">bloody_mcp.ext.events.ERR_RESOURCE_EXHAUSTED</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/ext/events/events.blood#L19" target="_blank" rel="noopener" title="bloody_mcp.ext.events.ERR_RESOURCE_EXHAUSTED on GitHub">pkg/bloody_mcp/ext/events/events.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub const bloody_mcp.ext.events.ERR_RESOURCE_EXHAUSTED: i32
```

`ResourceExhausted`: a server limit was reached; `data.limit` names it.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-events-ERR_UNSUPPORTED"><a class="ref-name" href="#bloody_mcp-ext-events-ERR_UNSUPPORTED">bloody_mcp.ext.events.ERR_UNSUPPORTED</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/ext/events/events.blood#L21" target="_blank" rel="noopener" title="bloody_mcp.ext.events.ERR_UNSUPPORTED on GitHub">pkg/bloody_mcp/ext/events/events.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub const bloody_mcp.ext.events.ERR_UNSUPPORTED: i32
```

`Unsupported`: a well-formed request for something not offered, such as a delivery mode.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-events-EXTENSION"><a class="ref-name" href="#bloody_mcp-ext-events-EXTENSION">bloody_mcp.ext.events.EXTENSION</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/ext/events/events.blood#L12" target="_blank" rel="noopener" title="bloody_mcp.ext.events.EXTENSION on GitHub">pkg/bloody_mcp/ext/events/events.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub const bloody_mcp.ext.events.EXTENSION: str
```

The events extension's identifier.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-events-MAX_PENDING_DELIVERIES"><a class="ref-name" href="#bloody_mcp-ext-events-MAX_PENDING_DELIVERIES">bloody_mcp.ext.events.MAX_PENDING_DELIVERIES</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/ext/events/webhook.blood#L12" target="_blank" rel="noopener" title="bloody_mcp.ext.events.MAX_PENDING_DELIVERIES on GitHub">pkg/bloody_mcp/ext/events/webhook.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub const bloody_mcp.ext.events.MAX_PENDING_DELIVERIES: u64
```

Event deliveries queued for one webhook subscription before its events stop being read.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-events-MAX_SENDING"><a class="ref-name" href="#bloody_mcp-ext-events-MAX_SENDING">bloody_mcp.ext.events.MAX_SENDING</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/ext/events/webhook.blood#L17" target="_blank" rel="noopener" title="bloody_mcp.ext.events.MAX_SENDING on GitHub">pkg/bloody_mcp/ext/events/webhook.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub const bloody_mcp.ext.events.MAX_SENDING: u64
```

Webhook POSTs one principal may have under way at once, so slow callbacks can't take every
sender.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-events-MAX_VERIFYING"><a class="ref-name" href="#bloody_mcp-ext-events-MAX_VERIFYING">bloody_mcp.ext.events.MAX_VERIFYING</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/ext/events/webhook.blood#L10" target="_blank" rel="noopener" title="bloody_mcp.ext.events.MAX_VERIFYING on GitHub">pkg/bloody_mcp/ext/events/webhook.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub const bloody_mcp.ext.events.MAX_VERIFYING: u64
```

Webhook verifications one principal may have under way at once.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-events-WEBHOOK_SENDERS"><a class="ref-name" href="#bloody_mcp-ext-events-WEBHOOK_SENDERS">bloody_mcp.ext.events.WEBHOOK_SENDERS</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/ext/events/webhook.blood#L19" target="_blank" rel="noopener" title="bloody_mcp.ext.events.WEBHOOK_SENDERS on GitHub">pkg/bloody_mcp/ext/events/webhook.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub const bloody_mcp.ext.events.WEBHOOK_SENDERS: u64
```

How many webhook POSTs `run_workers` sends at once.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-events-WEBHOOK_TTL_FLOOR"><a class="ref-name" href="#bloody_mcp-ext-events-WEBHOOK_TTL_FLOOR">bloody_mcp.ext.events.WEBHOOK_TTL_FLOOR</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/ext/events/webhook.blood#L5" target="_blank" rel="noopener" title="bloody_mcp.ext.events.WEBHOOK_TTL_FLOOR on GitHub">pkg/bloody_mcp/ext/events/webhook.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub const bloody_mcp.ext.events.WEBHOOK_TTL_FLOOR: std.time.Duration
```

The shortest webhook TTL granted.



<!-- /untrusted -->


## Trait implementations

<p class="ref-impls"><code id="bloody_mcp-ext-events-Eq_for_Batch">Eq for bloody_mcp.ext.events.Batch</code> <code id="bloody_mcp-ext-events-Eq_for_Buffered">Eq for bloody_mcp.ext.events.Buffered</code> <code id="bloody_mcp-ext-events-Eq_for_BufferRead">Eq for bloody_mcp.ext.events.BufferRead</code> <code id="bloody_mcp-ext-events-Eq_for_Descriptor">Eq for bloody_mcp.ext.events.Descriptor</code> <code id="bloody_mcp-ext-events-Eq_for_Event">Eq for bloody_mcp.ext.events.Event</code> <code id="bloody_mcp-ext-events-Eq_for_EventType">Eq for bloody_mcp.ext.events.EventType</code> <code id="bloody_mcp-ext-events-Eq_for_HookInfo">Eq for bloody_mcp.ext.events.HookInfo</code> <code id="bloody_mcp-ext-events-Eq_for_Lease">Eq for bloody_mcp.ext.events.Lease</code> <code id="bloody_mcp-ext-events-Eq_for_ListResult">Eq for bloody_mcp.ext.events.ListResult</code> <code id="bloody_mcp-ext-events-Eq_for_Occurrence">Eq for bloody_mcp.ext.events.Occurrence</code> <code id="bloody_mcp-ext-events-Eq_for_Options">Eq for bloody_mcp.ext.events.Options</code> <code id="bloody_mcp-ext-events-Eq_for_Poller">Eq for bloody_mcp.ext.events.Poller</code> <code id="bloody_mcp-ext-events-Eq_for_PollResult">Eq for bloody_mcp.ext.events.PollResult</code> <code id="bloody_mcp-ext-events-Eq_for_PollStep">Eq for bloody_mcp.ext.events.PollStep</code> <code id="bloody_mcp-ext-events-Eq_for_ReadDone">Eq for bloody_mcp.ext.events.ReadDone</code> <code id="bloody_mcp-ext-events-Eq_for_Send">Eq for bloody_mcp.ext.events.Send</code> <code id="bloody_mcp-ext-events-Eq_for_Streamer">Eq for bloody_mcp.ext.events.Streamer</code> <code id="bloody_mcp-ext-events-Eq_for_StreamMessage">Eq for bloody_mcp.ext.events.StreamMessage</code> <code id="bloody_mcp-ext-events-Eq_for_StreamRead">Eq for bloody_mcp.ext.events.StreamRead</code> <code id="bloody_mcp-ext-events-Eq_for_StreamTurn">Eq for bloody_mcp.ext.events.StreamTurn</code> <code id="bloody_mcp-ext-events-Eq_for_Subscriber">Eq for bloody_mcp.ext.events.Subscriber</code> <code id="bloody_mcp-ext-events-Eq_for_SubscribeResult">Eq for bloody_mcp.ext.events.SubscribeResult</code> <code id="bloody_mcp-ext-events-Eq_for_WebhookDelivery">Eq for bloody_mcp.ext.events.WebhookDelivery</code> <code id="bloody_mcp-ext-events-Eq_for_WebhookReceiver">Eq for bloody_mcp.ext.events.WebhookReceiver</code> <code id="bloody_mcp-ext-events-Eq_for_WebhookReply">Eq for bloody_mcp.ext.events.WebhookReply</code> <code id="bloody_mcp-ext-events-Eq_for_WebhookSubscription">Eq for bloody_mcp.ext.events.WebhookSubscription</code> <code id="bloody_mcp-ext-events-Json_for_Descriptor">std.Json for bloody_mcp.ext.events.Descriptor</code> <code id="bloody_mcp-ext-events-Json_for_ListResult">std.Json for bloody_mcp.ext.events.ListResult</code> <code id="bloody_mcp-ext-events-Json_for_Occurrence">std.Json for bloody_mcp.ext.events.Occurrence</code> <code id="bloody_mcp-ext-events-Json_for_PollResult">std.Json for bloody_mcp.ext.events.PollResult</code> <code id="bloody_mcp-ext-events-Json_for_SubscribeResult">std.Json for bloody_mcp.ext.events.SubscribeResult</code> <code id="bloody_mcp-ext-events-Show_for_Batch">Show for bloody_mcp.ext.events.Batch</code> <code id="bloody_mcp-ext-events-Show_for_Buffered">Show for bloody_mcp.ext.events.Buffered</code> <code id="bloody_mcp-ext-events-Show_for_BufferRead">Show for bloody_mcp.ext.events.BufferRead</code> <code id="bloody_mcp-ext-events-Show_for_Descriptor">Show for bloody_mcp.ext.events.Descriptor</code> <code id="bloody_mcp-ext-events-Show_for_Event">Show for bloody_mcp.ext.events.Event</code> <code id="bloody_mcp-ext-events-Show_for_EventType">Show for bloody_mcp.ext.events.EventType</code> <code id="bloody_mcp-ext-events-Show_for_HookInfo">Show for bloody_mcp.ext.events.HookInfo</code> <code id="bloody_mcp-ext-events-Show_for_Lease">Show for bloody_mcp.ext.events.Lease</code> <code id="bloody_mcp-ext-events-Show_for_ListResult">Show for bloody_mcp.ext.events.ListResult</code> <code id="bloody_mcp-ext-events-Show_for_Occurrence">Show for bloody_mcp.ext.events.Occurrence</code> <code id="bloody_mcp-ext-events-Show_for_Options">Show for bloody_mcp.ext.events.Options</code> <code id="bloody_mcp-ext-events-Show_for_Poller">Show for bloody_mcp.ext.events.Poller</code> <code id="bloody_mcp-ext-events-Show_for_PollResult">Show for bloody_mcp.ext.events.PollResult</code> <code id="bloody_mcp-ext-events-Show_for_PollStep">Show for bloody_mcp.ext.events.PollStep</code> <code id="bloody_mcp-ext-events-Show_for_ReadDone">Show for bloody_mcp.ext.events.ReadDone</code> <code id="bloody_mcp-ext-events-Show_for_Send">Show for bloody_mcp.ext.events.Send</code> <code id="bloody_mcp-ext-events-Show_for_Streamer">Show for bloody_mcp.ext.events.Streamer</code> <code id="bloody_mcp-ext-events-Show_for_StreamMessage">Show for bloody_mcp.ext.events.StreamMessage</code> <code id="bloody_mcp-ext-events-Show_for_StreamRead">Show for bloody_mcp.ext.events.StreamRead</code> <code id="bloody_mcp-ext-events-Show_for_StreamTurn">Show for bloody_mcp.ext.events.StreamTurn</code> <code id="bloody_mcp-ext-events-Show_for_Subscriber">Show for bloody_mcp.ext.events.Subscriber</code> <code id="bloody_mcp-ext-events-Show_for_SubscribeResult">Show for bloody_mcp.ext.events.SubscribeResult</code> <code id="bloody_mcp-ext-events-Show_for_WebhookDelivery">Show for bloody_mcp.ext.events.WebhookDelivery</code> <code id="bloody_mcp-ext-events-Show_for_WebhookReceiver">Show for bloody_mcp.ext.events.WebhookReceiver</code> <code id="bloody_mcp-ext-events-Show_for_WebhookReply">Show for bloody_mcp.ext.events.WebhookReply</code> <code id="bloody_mcp-ext-events-Show_for_WebhookSubscription">Show for bloody_mcp.ext.events.WebhookSubscription</code></p>


## Files

| File | Items |
|---|---|
| [pkg/bloody_mcp/ext/events/events_client.blood](https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/ext/events/events_client.blood) | 21 |
| [pkg/bloody_mcp/ext/events/events.blood](https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/ext/events/events.blood) | 15 |
| [pkg/bloody_mcp/ext/events/push.blood](https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/ext/events/push.blood) | 1 |
| [pkg/bloody_mcp/ext/events/requests.blood](https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/ext/events/requests.blood) | 8 |
| [pkg/bloody_mcp/ext/events/store.blood](https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/ext/events/store.blood) | 10 |
| [pkg/bloody_mcp/ext/events/webhook.blood](https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/ext/events/webhook.blood) | 11 |

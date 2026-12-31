---
title: std/asserts
description: assert_eq, expect and the Asserts service blood test provides.
---

`std/asserts` has 16 public items in blood 0.0.29. Parameters borrow unless the signature says `mut` or `move`. `blood show --docs NAME` prints the same text offline.

<div class="ref-start"></div>

## Services

<div class="ref-item" id="std-test-Asserts"><a class="ref-name" href="#std-test-Asserts">std.test.Asserts</a><a class="ref-of" href="#of-std-test-Asserts">1 operation</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/asserts.blood#L8" target="_blank" rel="noopener" title="std.test.Asserts on GitHub">std/asserts.blood ↗</a></div>

```blood sig
pub service std.test.Asserts
```

<div class="ref-members" id="of-std-test-Asserts">

<p class="ref-sub">Operations</p>

<div class="ref-item" id="std-test-Asserts-check" data-of="std.test.Asserts"><a class="ref-name" href="#std-test-Asserts-check">std.test.Asserts.check</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/asserts.blood#L9" target="_blank" rel="noopener" title="std.test.Asserts.check on GitHub">std/asserts.blood ↗</a></div>

```blood sig
fn std.test.Asserts.check(site: u64, ok: bool)
```

</div>


## Layers

<div class="ref-item" id="std-test-RecordAsserts"><a class="ref-name" href="#std-test-RecordAsserts">std.test.RecordAsserts</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/asserts.blood#L16" target="_blank" rel="noopener" title="std.test.RecordAsserts on GitHub">std/asserts.blood ↗</a></div>

```blood sig
pub layer std.test.RecordAsserts: std.test.Asserts
```

What `blood test` provides for `Asserts`: it counts each check and records each failed one's
site for the test's report. A failed check ends the test immediately without unwinding,
running `defer`/`errdefer`, or continuing: in the VM it traps with `AssertionFailed`, and in
native code it writes the diagnostic to stderr and calls `_exit(1)` (see `BirOp.TestCheck`).


## Functions

<div class="ref-item" id="std-test-assert_close"><a class="ref-name" href="#std-test-assert_close">std.test.assert_close</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/asserts.blood#L156" target="_blank" rel="noopener" title="std.test.assert_close on GitHub">std/asserts.blood ↗</a></div>

```blood sig
pub fn std.test.assert_close(label: str, got: f64, want: f64, tol: f64) needs { std.test.Asserts }
```

Checks that `got` is within `tol` of `want`. Fails when `tol` is negative, `NaN`, or infinite,
or when either `got` or `want` is `NaN`. Matching infinities (`+inf` with `+inf`, `-inf` with
`-inf`) and signed zeros (`-0.0` with `+0.0`) pass when `tol` is finite and non-negative.

<div class="ref-item" id="std-test-assert_contains"><a class="ref-name" href="#std-test-assert_contains">std.test.assert_contains</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/asserts.blood#L178" target="_blank" rel="noopener" title="std.test.assert_contains on GitHub">std/asserts.blood ↗</a></div>

```blood sig
pub fn std.test.assert_contains(label: str, haystack: str, needle: str) needs { std.test.Asserts }
```

Checks that `haystack` contains `needle` as a substring, printing `label`, `haystack`, and
`needle` on failure.

<div class="ref-item" id="std-test-assert_eq"><a class="ref-name" href="#std-test-assert_eq">std.test.assert_eq</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/asserts.blood#L123" target="_blank" rel="noopener" title="std.test.assert_eq on GitHub">std/asserts.blood ↗</a></div>

```blood sig
pub fn std.test.assert_eq<T: std.Eq>(label: str, got: T, want: T) needs { std.test.Asserts }
```

Checks that two values are equal, printing `label` on failure. The bound is `Eq` alone.

<div class="ref-item" id="std-test-assert_eq_str"><a class="ref-name" href="#std-test-assert_eq_str">std.test.assert_eq_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/asserts.blood#L112" target="_blank" rel="noopener" title="std.test.assert_eq_str on GitHub">std/asserts.blood ↗</a></div>

```blood sig
pub fn std.test.assert_eq_str(label: str, got: str, want: str) needs { std.test.Asserts }
```

Checks that two strings are equal, printing `label`, `got` and `want` on failure.

<div class="ref-item" id="std-test-assert_msg"><a class="ref-name" href="#std-test-assert_msg">std.test.assert_msg</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/asserts.blood#L103" target="_blank" rel="noopener" title="std.test.assert_msg on GitHub">std/asserts.blood ↗</a></div>

```blood sig
pub fn std.test.assert_msg(ok: bool, label: str) needs { std.test.Asserts }
```

Checks `ok`, printing `label` in full without `!= ""` on failure. Direct calls are rewritten
by the resolver to a call-site `assert` so failures report the caller's own source location.

<div class="ref-item" id="std-test-assert_msg_tag"><a class="ref-name" href="#std-test-assert_msg_tag">std.test.assert_msg_tag</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/asserts.blood#L39" target="_blank" rel="noopener" title="std.test.assert_msg_tag on GitHub">std/asserts.blood ↗</a></div>

```blood sig
pub fn std.test.assert_msg_tag(ok: bool, label: str) -> str needs { std.test.Asserts }
```

Returns `""` when `ok` holds, or the framed failure message from [`std.test.fail_msg_tag`](std-asserts.html#std-test-fail_msg_tag)
when `ok` is false. Direct calls to [`std.test.assert_msg`](std-asserts.html#std-test-assert_msg) desugar to
`assert std.test.assert_msg_tag(ok, label) == ""` at the call site.

<div class="ref-item" id="std-test-assert_ne"><a class="ref-name" href="#std-test-assert_ne">std.test.assert_ne</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/asserts.blood#L139" target="_blank" rel="noopener" title="std.test.assert_ne on GitHub">std/asserts.blood ↗</a></div>

```blood sig
pub fn std.test.assert_ne<T: std.Eq + std.Show>(label: str, got: T, unexpected: T) needs { std.test.Asserts }
```

Checks that `got` does not equal `unexpected`, printing `label` and `got` formatted with
[`std.Show`](std-core.html#std-Show) on failure. Types whose `std.Show` formats a [`std.Redacted`](std-crypto.html#std-Redacted) field print
`<REDACTED>` automatically.

<div class="ref-item" id="std-test-expect"><a class="ref-name" href="#std-test-expect">std.test.expect</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/asserts.blood#L210" target="_blank" rel="noopener" title="std.test.expect on GitHub">std/asserts.blood ↗</a></div>

```blood sig
pub fn std.test.expect(got: str, content: str) needs { std.test.Asserts }
```

Checks that `got` equals `content`. Direct calls are rewritten by the resolver to
[`std.test.expect_at`](std-asserts.html#std-test-expect_at) with the call's own `std.dbg_site`, so `blood test --update` can
rewrite `content` in place when they differ.

<div class="ref-item" id="std-test-expect_at"><a class="ref-name" href="#std-test-expect_at">std.test.expect_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/asserts.blood#L216" target="_blank" rel="noopener" title="std.test.expect_at on GitHub">std/asserts.blood ↗</a></div>

```blood sig
pub fn std.test.expect_at(got: str, content: str, site: u64) needs { std.test.Asserts }
```

Like [`std.test.expect`](std-asserts.html#std-test-expect), carrying a located site supplied directly by `std.dbg_site`.
The ordinary [`std.test.expect`](std-asserts.html#std-test-expect) spelling supplies it automatically.

<div class="ref-item" id="std-test-fail_msg"><a class="ref-name" href="#std-test-fail_msg">std.test.fail_msg</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/asserts.blood#L49" target="_blank" rel="noopener" title="std.test.fail_msg on GitHub">std/asserts.blood ↗</a></div>

```blood sig
pub fn std.test.fail_msg(label: str) needs { std.test.Asserts }
```

Fails the calling test, printing `label` in full without `!= ""`. Direct calls are rewritten by
the resolver to a call-site `assert` so failures report the caller's own source location.

<div class="ref-item" id="std-test-fail_msg_tag"><a class="ref-name" href="#std-test-fail_msg_tag">std.test.fail_msg_tag</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/asserts.blood#L30" target="_blank" rel="noopener" title="std.test.fail_msg_tag on GitHub">std/asserts.blood ↗</a></div>

```blood sig
pub fn std.test.fail_msg_tag(label: str) -> str needs { std.test.Asserts }
```

Builds the framed failure message payload for [`std.test.fail_msg`](std-asserts.html#std-test-fail_msg) and
[`std.test.assert_msg`](std-asserts.html#std-test-assert_msg). Direct calls to those helpers desugar to a call-site `assert`
against this helper so failures report the caller's own location and print the message cleanly.

<div class="ref-item" id="std-test-fail_tagged"><a class="ref-name" href="#std-test-fail_tagged">std.test.fail_tagged</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/asserts.blood#L94" target="_blank" rel="noopener" title="std.test.fail_tagged on GitHub">std/asserts.blood ↗</a></div>

```blood sig
pub fn std.test.fail_tagged(tag: u64, label: str) needs { std.test.Asserts }
```

Fails the calling test with `label` and a machine-readable 64-bit `tag` so a runner or
shrinker can match failures by identity even when multiple bugs share one helper site (such as
`verify.Spec.walk`). Uses its own `assert` site distinct from [`std.test.fail_msg`](std-asserts.html#std-test-fail_msg).

<div class="ref-item" id="std-test-skip"><a class="ref-name" href="#std-test-skip">std.test.skip</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/asserts.blood#L74" target="_blank" rel="noopener" title="std.test.skip on GitHub">std/asserts.blood ↗</a></div>

```blood sig
pub fn std.test.skip(reason: str) needs { std.test.Asserts }
```

Stops the calling test immediately and reports it as skipped with `reason` (counted under
`skipped=`, exiting 0 when no test fails or is refused, and never cached as a pass). Fails the
test if `reason` is empty or ASCII-whitespace-only, matching `@skip("reason")`. Like a failed
`assert`, this stops without unwinding or running `defer`/`errdefer`.

In a `prop` or multi-seed test, `skip` skips the whole test on the first trial that calls it.
To discard only one generated input and keep running trials, call [`std.Gen.reject`](std-gen.html#std-Gen-reject) or
[`std.Tape.reject`](std-tape.html#std-Tape-reject) instead.


## Files

| File | Items |
|---|---|
| [std/asserts.blood](https://github.com/anomalyco/blood/blob/v0.0.29/std/asserts.blood) | 16 |

---
title: std/asserts
description: assert_eq, expect and the Asserts service blood test provides. 9 public items, generated from blood's own signatures and doc comments.
---

Generated with `blood map --sig --docs` from blood 0.0.19. Parameters borrow unless the signature says `mut` or `move`. Look one up offline with `blood show --docs NAME`.

| File | Items |
|---|---|
| [std/asserts.blood](#std-asserts-blood) | 9 |

## std/asserts.blood

<p class="ref-kind">Services</p>

<div class="ref-item" id="std-test-Asserts"><a class="ref-name" href="#std-test-Asserts">std.test.Asserts</a></div>

```blood sig
pub service std.test.Asserts
```

<p class="ref-kind">Layers</p>

<div class="ref-item" id="std-test-RecordAsserts"><a class="ref-name" href="#std-test-RecordAsserts">std.test.RecordAsserts</a></div>

```blood sig
pub layer std.test.RecordAsserts: std.test.Asserts
```

What `blood test` provides for `Asserts`: it counts each check and records each failed one's site for the test's report.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-test-assert_eq"><a class="ref-name" href="#std-test-assert_eq">std.test.assert_eq</a></div>

```blood sig
pub fn std.test.assert_eq<T: std.Eq>(label: str, got: T, want: T) needs { std.test.Asserts }
```

Checks that two values are equal, printing `label` on failure.

<div class="ref-item" id="std-test-assert_eq_str"><a class="ref-name" href="#std-test-assert_eq_str">std.test.assert_eq_str</a></div>

```blood sig
pub fn std.test.assert_eq_str(label: str, got: str, want: str) needs { std.test.Asserts }
```

Checks that two strings are equal, printing `label`, `got` and `want` on failure.

<div class="ref-item" id="std-test-assert_msg"><a class="ref-name" href="#std-test-assert_msg">std.test.assert_msg</a></div>

```blood sig
pub fn std.test.assert_msg(ok: bool, label: str) needs { std.test.Asserts }
```

Checks `ok`, printing `label` on failure.

<div class="ref-item" id="std-test-expect"><a class="ref-name" href="#std-test-expect">std.test.expect</a></div>

```blood sig
pub fn std.test.expect(got: str, content: str) needs { std.test.Asserts }
```

Checks that `got` equals `content`.

<div class="ref-item" id="std-test-expect_at"><a class="ref-name" href="#std-test-expect_at">std.test.expect_at</a></div>

```blood sig
pub fn std.test.expect_at(got: str, content: str, site: u64) needs { std.test.Asserts }
```

Like [`std.test.expect`](std-asserts.html#std-test-expect), carrying the call's located site word (`0` when absent).

<div class="ref-item" id="std-test-fail_msg"><a class="ref-name" href="#std-test-fail_msg">std.test.fail_msg</a></div>

```blood sig
pub fn std.test.fail_msg(label: str) needs { std.test.Asserts }
```

Fails the calling test, printing `label`.

<div class="ref-item" id="std-test-fail_tagged"><a class="ref-name" href="#std-test-fail_tagged">std.test.fail_tagged</a></div>

```blood sig
pub fn std.test.fail_tagged(tag: u64, label: str) needs { std.test.Asserts }
```

Fails the calling test with `label` and a machine-readable 64-bit `tag` so a runner or shrinker can match failures by identity even when multiple bugs share one helper site (such as `verify.Spec.walk`).


---
title: grammar
description: Constrains model output to a JSON Schema, regex or EBNF grammar. 40 public items.
---

```sh
blood pkg add grammar
```

This page has the README from [pkg/grammar](https://github.com/anomalyco/blood/tree/v0.0.27/pkg/grammar) at v0.0.27, then [every public item](#api). The README's code samples are upstream's and weren't compiled for this site.

Pure-Blood constrained-decoding engine with a C11 shared-library ABI (`bg_*`) supporting JSON Schema, regular expressions, EBNF grammars, and structural tags.

## Layout

- `package.blood`, `*.blood` — `grammar` package source at the package root
- `include/blood_grammar.h` — C11 header (status/dialect/flag constants, lifetime contract, `bg_*` exports)
- `test_capi.c` — standalone C11 ABI and concurrency test

## Build and test

```sh
mkdir -p target
blood build grammar --release --emit cdylib -o target/libblood_grammar.so
cc -std=c11 -Wall -Wextra -Werror -O2 -Ipkg/grammar/include pkg/grammar/test_capi.c \
  target/libblood_grammar.so -Wl,-rpath,'$ORIGIN' -lpthread -o target/test_capi
./target/test_capi
```

On macOS, use `target/libblood_grammar.dylib` instead of `target/libblood_grammar.so` and
replace `-Wl,-rpath,'$ORIGIN'` with `-Wl,-rpath,@loader_path`. Pass `--db DIR` to use a separate
compiler store, `--emit-header PATH` to emit a C header, or set `BLOOD_CPU` to pick a target CPU.

Blood unit tests:

```sh
blood test pkg/grammar/
```

## Dialect and grammar contract

- **Dialects:** `BG_DIALECT_XGRAMMAR` (0), `BG_DIALECT_LLGUIDANCE` (1), and `BG_DIALECT_RFC8259` (2). Prefer matching the grammar dialect to the vocabulary dialect; cross-dialect `dialect_override` skips vocabulary-specific string slabs and falls back to exact VM stepping.
- **Strict JSON objects:** bare `{"type":"object"}` stays open. An object with constraint keywords (`properties`, `patternProperties`, `required`, `minProperties`/`maxProperties`, `dependencies`) and no explicit `additionalProperties` rejects unknown keys when `BG_FLAG_STRICT_MODE` is set.
- **`prefixItems`:** in `BG_DIALECT_XGRAMMAR` with `BG_FLAG_STRICT_MODE` and no explicit `minItems`, all tuple items are required (rejecting `[]`). Under `BG_DIALECT_RFC8259` or with explicit `minItems: 0`, `[]` is allowed.
- **Root `{}`:** in `BG_DIALECT_XGRAMMAR`, an unconstrained root `{}` rejects leading whitespace; nested object values and array elements keep normal whitespace when `BG_FLAG_ANY_WHITESPACE` is set.
- **Structural whitespace:** `[ \n\t]` in `BG_DIALECT_XGRAMMAR`; `[ \n\t\r]` in `BG_DIALECT_RFC8259`.
- **String content and `minLength: 0`:** `minLength: 0` with no `maxLength` uses the unbounded string mode (preserving JSON escapes and tabs). In JSON `pattern` (such as `^[^"]{1,5}$`), `grammar` enforces JSON wire framing rather than accepting raw unescaped control bytes or invalid UTF-8 lead bytes.
- **Numeric `multipleOf`:** enforced by an exact DFA (for example, `multipleOf: 2` rejects EOF after `1`, unlike looser JSON Schema matchers).
- **Unicode scalar ranges:** character classes in JSON `pattern`, `bg_compile_regex`, and EBNF decode Unicode scalar endpoints (including BMP/CJK and 4-byte supplementary planes, and negated ranges) into UTF-8 byte transitions. Unsupported constructs (`\p`/`\P`, POSIX bracket classes `[:...:]`/`[....]`/`[=...=]`, shorthand range endpoints like `[\d-a]`, unpaired surrogates, reversed ranges, and unrecognized letter escapes) fail closed.
- **Structural tags:** `any_text` combines its `excludes` list (including `excludes: []`) with the enclosing `end` terminator.
- **Completion vs. termination:** `bg_matcher_is_complete` reports whether EOF closure is reachable (including nullable branches); `bg_matcher_is_terminated` reports whether sampling has stopped (after accepting a stop token, or upon reaching a complete state when created with `terminate_without_stop`).
- **Override stop tokens:** `bg_matcher_new_ex` with `has_override != 0` replaces the vocabulary's default stop set and reevaluates non-special default stop tokens removed from the override across all fast paths and `bg_matcher_speculative_step`.
- **Triggers:** `bg_matcher_set_trigger` and `bg_matcher_set_trigger_tokens` validate every trigger ID and `bound_token_id` against `bg_vocab_size` before mutating the matcher. `bg_matcher_accept_bytes` returns `BG_ERR_ARGS` while the matcher is in the bound-forced trigger state.
- **Rollback and speculation:** each matcher keeps a circular rollback ring of `BG_HIST_CAP` (256) committed steps. `bg_matcher_verify_draft` verifies and commits the longest valid prefix of a draft token array (and optionally fills the next-token bitmask) in a single lock/stripe acquisition, rolling back cleanly on `BG_ERR_LIMIT`. `bg_matcher_speculative_step` evaluates drafts without pushing onto the committed rollback ring.
- **Safety limits:** exceeding stack depth (1024), active fork states (4096), epsilon work (16384), stack frames (131072), or DFS stack entries (262144) returns `BG_ERR_LIMIT` without publishing a partial mask or corrupting matcher state.
- **Lifetime and errors:** see `include/blood_grammar.h` for refcounted handle lifetime, thread registration, and batch preflight rules. `BG_ERR_COMPILE_TIMEOUT` (`-8`) is reserved for caller-side deadlines.

## API

Generated with `blood map` and `blood show` from blood 0.0.27. Parameters borrow unless the signature says `mut` or `move`.

<div class="ref-start"></div>

## Functions

<div class="ref-item" id="grammar-bg_abi_version"><a class="ref-name" href="#grammar-bg_abi_version">grammar.bg_abi_version</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/grammar/ffi.blood#L116" target="_blank" rel="noopener" title="grammar.bg_abi_version on GitHub">pkg/grammar/ffi.blood ↗</a></div>

```blood sig
pub fn grammar.bg_abi_version() -> u32
```

<div class="ref-item" id="grammar-bg_accept_and_fill_batch"><a class="ref-name" href="#grammar-bg_accept_and_fill_batch">grammar.bg_accept_and_fill_batch</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/grammar/ffi.blood#L314" target="_blank" rel="noopener" title="grammar.bg_accept_and_fill_batch on GitHub">pkg/grammar/ffi.blood ↗</a></div>

```blood sig
pub fn grammar.bg_accept_and_fill_batch(matcher_handles: [u64], accepted_tokens: [i32], mut out_bitmasks: [u32], row_stride_words: u32) -> i32
```

<div class="ref-item" id="grammar-bg_accept_and_fill_batch_flags"><a class="ref-name" href="#grammar-bg_accept_and_fill_batch_flags">grammar.bg_accept_and_fill_batch_flags</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/grammar/ffi.blood#L324" target="_blank" rel="noopener" title="grammar.bg_accept_and_fill_batch_flags on GitHub">pkg/grammar/ffi.blood ↗</a></div>

```blood sig
pub fn grammar.bg_accept_and_fill_batch_flags(matcher_handles: [u64], accepted_tokens: [i32], mut out_bitmasks: [u32], row_stride_words: u32, mut out_accepted: [u8]) -> i32
```

<div class="ref-item" id="grammar-bg_accept_and_fill_batch_indexed"><a class="ref-name" href="#grammar-bg_accept_and_fill_batch_indexed">grammar.bg_accept_and_fill_batch_indexed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/grammar/ffi.blood#L335" target="_blank" rel="noopener" title="grammar.bg_accept_and_fill_batch_indexed on GitHub">pkg/grammar/ffi.blood ↗</a></div>

```blood sig
pub fn grammar.bg_accept_and_fill_batch_indexed(matcher_handles: [u64], accepted_tokens: [i32], row_indices: [i32], mut out_bitmasks: [u32], row_stride_words: u32, mut out_accepted: [u8]) -> i32
```

<div class="ref-item" id="grammar-bg_batch_fill_bitmask"><a class="ref-name" href="#grammar-bg_batch_fill_bitmask">grammar.bg_batch_fill_bitmask</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/grammar/ffi.blood#L227" target="_blank" rel="noopener" title="grammar.bg_batch_fill_bitmask on GitHub">pkg/grammar/ffi.blood ↗</a></div>

```blood sig
pub fn grammar.bg_batch_fill_bitmask(matcher_handles: [u64], mut out_bitmasks: [u32], row_stride_words: u32) -> i32
```

<div class="ref-item" id="grammar-bg_compile_ebnf"><a class="ref-name" href="#grammar-bg_compile_ebnf">grammar.bg_compile_ebnf</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/grammar/ffi.blood#L178" target="_blank" rel="noopener" title="grammar.bg_compile_ebnf on GitHub">pkg/grammar/ffi.blood ↗</a></div>

```blood sig
pub fn grammar.bg_compile_ebnf(vocab_h: u64, ebnf_utf8: [u8], root_rule_utf8: [u8]) -> u64
```

<div class="ref-item" id="grammar-bg_compile_ebnf_ex"><a class="ref-name" href="#grammar-bg_compile_ebnf_ex">grammar.bg_compile_ebnf_ex</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/grammar/ffi.blood#L173" target="_blank" rel="noopener" title="grammar.bg_compile_ebnf_ex on GitHub">pkg/grammar/ffi.blood ↗</a></div>

```blood sig
pub fn grammar.bg_compile_ebnf_ex(vocab_h: u64, ebnf_utf8: [u8], root_rule_utf8: [u8], mut out_err: [i32]) -> u64
```

<div class="ref-item" id="grammar-bg_compile_json_schema"><a class="ref-name" href="#grammar-bg_compile_json_schema">grammar.bg_compile_json_schema</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/grammar/ffi.blood#L152" target="_blank" rel="noopener" title="grammar.bg_compile_json_schema on GitHub">pkg/grammar/ffi.blood ↗</a></div>

```blood sig
pub fn grammar.bg_compile_json_schema(vocab_h: u64, schema_json: [u8], flags: u32) -> u64
```

<div class="ref-item" id="grammar-bg_compile_json_schema_ex"><a class="ref-name" href="#grammar-bg_compile_json_schema_ex">grammar.bg_compile_json_schema_ex</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/grammar/ffi.blood#L157" target="_blank" rel="noopener" title="grammar.bg_compile_json_schema_ex on GitHub">pkg/grammar/ffi.blood ↗</a></div>

```blood sig
pub fn grammar.bg_compile_json_schema_ex(vocab_h: u64, schema_json: [u8], flags: u32, dialect_override: i32, mut out_err: [i32]) -> u64
```

<div class="ref-item" id="grammar-bg_compile_regex"><a class="ref-name" href="#grammar-bg_compile_regex">grammar.bg_compile_regex</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/grammar/ffi.blood#L168" target="_blank" rel="noopener" title="grammar.bg_compile_regex on GitHub">pkg/grammar/ffi.blood ↗</a></div>

```blood sig
pub fn grammar.bg_compile_regex(vocab_h: u64, pattern_utf8: [u8], flags: u32, mut out_err: [i32]) -> u64
```

<div class="ref-item" id="grammar-bg_compile_structural_tag"><a class="ref-name" href="#grammar-bg_compile_structural_tag">grammar.bg_compile_structural_tag</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/grammar/ffi.blood#L183" target="_blank" rel="noopener" title="grammar.bg_compile_structural_tag on GitHub">pkg/grammar/ffi.blood ↗</a></div>

```blood sig
pub fn grammar.bg_compile_structural_tag(vocab_h: u64, tag_json: [u8], flags: u32) -> u64
```

<div class="ref-item" id="grammar-bg_grammar_free"><a class="ref-name" href="#grammar-bg_grammar_free">grammar.bg_grammar_free</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/grammar/ffi.blood#L194" target="_blank" rel="noopener" title="grammar.bg_grammar_free on GitHub">pkg/grammar/ffi.blood ↗</a></div>

```blood sig
pub fn grammar.bg_grammar_free(grammar_h: u64)
```

<div class="ref-item" id="grammar-bg_grammar_has_forks"><a class="ref-name" href="#grammar-bg_grammar_has_forks">grammar.bg_grammar_has_forks</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/grammar/ffi.blood#L191" target="_blank" rel="noopener" title="grammar.bg_grammar_has_forks on GitHub">pkg/grammar/ffi.blood ↗</a></div>

```blood sig
pub fn grammar.bg_grammar_has_forks(grammar_h: u64) -> u32
```

<div class="ref-item" id="grammar-bg_grammar_inst_count"><a class="ref-name" href="#grammar-bg_grammar_inst_count">grammar.bg_grammar_inst_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/grammar/ffi.blood#L188" target="_blank" rel="noopener" title="grammar.bg_grammar_inst_count on GitHub">pkg/grammar/ffi.blood ↗</a></div>

```blood sig
pub fn grammar.bg_grammar_inst_count(grammar_h: u64) -> u32
```

<div class="ref-item" id="grammar-bg_matcher_accept_bytes"><a class="ref-name" href="#grammar-bg_matcher_accept_bytes">grammar.bg_matcher_accept_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/grammar/ffi.blood#L241" target="_blank" rel="noopener" title="grammar.bg_matcher_accept_bytes on GitHub">pkg/grammar/ffi.blood ↗</a></div>

```blood sig
pub fn grammar.bg_matcher_accept_bytes(matcher_h: u64, raw_bytes: [u8]) -> i32
```

<div class="ref-item" id="grammar-bg_matcher_accept_token"><a class="ref-name" href="#grammar-bg_matcher_accept_token">grammar.bg_matcher_accept_token</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/grammar/ffi.blood#L236" target="_blank" rel="noopener" title="grammar.bg_matcher_accept_token on GitHub">pkg/grammar/ffi.blood ↗</a></div>

```blood sig
pub fn grammar.bg_matcher_accept_token(matcher_h: u64, token_id: i32) -> i32
```

<div class="ref-item" id="grammar-bg_matcher_clone_reset"><a class="ref-name" href="#grammar-bg_matcher_clone_reset">grammar.bg_matcher_clone_reset</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/grammar/ffi.blood#L251" target="_blank" rel="noopener" title="grammar.bg_matcher_clone_reset on GitHub">pkg/grammar/ffi.blood ↗</a></div>

```blood sig
pub fn grammar.bg_matcher_clone_reset(matcher_h: u64) -> u64
```

<div class="ref-item" id="grammar-bg_matcher_fill_bitmask"><a class="ref-name" href="#grammar-bg_matcher_fill_bitmask">grammar.bg_matcher_fill_bitmask</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/grammar/ffi.blood#L222" target="_blank" rel="noopener" title="grammar.bg_matcher_fill_bitmask on GitHub">pkg/grammar/ffi.blood ↗</a></div>

```blood sig
pub fn grammar.bg_matcher_fill_bitmask(matcher_h: u64, mut out_bitmask: [u32]) -> i32
```

<div class="ref-item" id="grammar-bg_matcher_find_jump_forward"><a class="ref-name" href="#grammar-bg_matcher_find_jump_forward">grammar.bg_matcher_find_jump_forward</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/grammar/ffi.blood#L283" target="_blank" rel="noopener" title="grammar.bg_matcher_find_jump_forward on GitHub">pkg/grammar/ffi.blood ↗</a></div>

```blood sig
pub fn grammar.bg_matcher_find_jump_forward(matcher_h: u64, mut out_buf: [u8]) -> i32
```

<div class="ref-item" id="grammar-bg_matcher_free"><a class="ref-name" href="#grammar-bg_matcher_free">grammar.bg_matcher_free</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/grammar/ffi.blood#L210" target="_blank" rel="noopener" title="grammar.bg_matcher_free on GitHub">pkg/grammar/ffi.blood ↗</a></div>

```blood sig
pub fn grammar.bg_matcher_free(matcher_h: u64)
```

<div class="ref-item" id="grammar-bg_matcher_is_complete"><a class="ref-name" href="#grammar-bg_matcher_is_complete">grammar.bg_matcher_is_complete</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/grammar/ffi.blood#L219" target="_blank" rel="noopener" title="grammar.bg_matcher_is_complete on GitHub">pkg/grammar/ffi.blood ↗</a></div>

```blood sig
pub fn grammar.bg_matcher_is_complete(matcher_h: u64) -> i32
```

<div class="ref-item" id="grammar-bg_matcher_is_terminated"><a class="ref-name" href="#grammar-bg_matcher_is_terminated">grammar.bg_matcher_is_terminated</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/grammar/ffi.blood#L216" target="_blank" rel="noopener" title="grammar.bg_matcher_is_terminated on GitHub">pkg/grammar/ffi.blood ↗</a></div>

```blood sig
pub fn grammar.bg_matcher_is_terminated(matcher_h: u64) -> i32
```

<div class="ref-item" id="grammar-bg_matcher_new"><a class="ref-name" href="#grammar-bg_matcher_new">grammar.bg_matcher_new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/grammar/ffi.blood#L197" target="_blank" rel="noopener" title="grammar.bg_matcher_new on GitHub">pkg/grammar/ffi.blood ↗</a></div>

```blood sig
pub fn grammar.bg_matcher_new(grammar_h: u64) -> u64
```

<div class="ref-item" id="grammar-bg_matcher_new_ex"><a class="ref-name" href="#grammar-bg_matcher_new_ex">grammar.bg_matcher_new_ex</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/grammar/ffi.blood#L200" target="_blank" rel="noopener" title="grammar.bg_matcher_new_ex on GitHub">pkg/grammar/ffi.blood ↗</a></div>

```blood sig
pub fn grammar.bg_matcher_new_ex(grammar_h: u64, override_stops: [u32], has_override: u32, terminate_without_stop: u32) -> u64
```

<div class="ref-item" id="grammar-bg_matcher_probe_token"><a class="ref-name" href="#grammar-bg_matcher_probe_token">grammar.bg_matcher_probe_token</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/grammar/ffi.blood#L246" target="_blank" rel="noopener" title="grammar.bg_matcher_probe_token on GitHub">pkg/grammar/ffi.blood ↗</a></div>

```blood sig
pub fn grammar.bg_matcher_probe_token(matcher_h: u64, token_id: i32) -> i32
```

<div class="ref-item" id="grammar-bg_matcher_reset"><a class="ref-name" href="#grammar-bg_matcher_reset">grammar.bg_matcher_reset</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/grammar/ffi.blood#L213" target="_blank" rel="noopener" title="grammar.bg_matcher_reset on GitHub">pkg/grammar/ffi.blood ↗</a></div>

```blood sig
pub fn grammar.bg_matcher_reset(matcher_h: u64) -> i32
```

<div class="ref-item" id="grammar-bg_matcher_rollback"><a class="ref-name" href="#grammar-bg_matcher_rollback">grammar.bg_matcher_rollback</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/grammar/ffi.blood#L278" target="_blank" rel="noopener" title="grammar.bg_matcher_rollback on GitHub">pkg/grammar/ffi.blood ↗</a></div>

```blood sig
pub fn grammar.bg_matcher_rollback(matcher_h: u64, num_tokens: u32) -> i32
```

<div class="ref-item" id="grammar-bg_matcher_set_trigger"><a class="ref-name" href="#grammar-bg_matcher_set_trigger">grammar.bg_matcher_set_trigger</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/grammar/ffi.blood#L254" target="_blank" rel="noopener" title="grammar.bg_matcher_set_trigger on GitHub">pkg/grammar/ffi.blood ↗</a></div>

```blood sig
pub fn grammar.bg_matcher_set_trigger(matcher_h: u64, trigger_token: i32, bound_token_id: i32) -> i32
```

<div class="ref-item" id="grammar-bg_matcher_set_trigger_tokens"><a class="ref-name" href="#grammar-bg_matcher_set_trigger_tokens">grammar.bg_matcher_set_trigger_tokens</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/grammar/ffi.blood#L259" target="_blank" rel="noopener" title="grammar.bg_matcher_set_trigger_tokens on GitHub">pkg/grammar/ffi.blood ↗</a></div>

```blood sig
pub fn grammar.bg_matcher_set_trigger_tokens(matcher_h: u64, trigger_ids: [i32], bound_token_id: i32) -> i32
```

<div class="ref-item" id="grammar-bg_matcher_speculative_step"><a class="ref-name" href="#grammar-bg_matcher_speculative_step">grammar.bg_matcher_speculative_step</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/grammar/ffi.blood#L288" target="_blank" rel="noopener" title="grammar.bg_matcher_speculative_step on GitHub">pkg/grammar/ffi.blood ↗</a></div>

```blood sig
pub fn grammar.bg_matcher_speculative_step(matcher_h: u64, accepted_token: i32, draft_tokens: [i32], mut out_bitmasks: [u32], mut out_validated_drafts: [i32]) -> i32
```

<div class="ref-item" id="grammar-bg_matcher_step"><a class="ref-name" href="#grammar-bg_matcher_step">grammar.bg_matcher_step</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/grammar/ffi.blood#L299" target="_blank" rel="noopener" title="grammar.bg_matcher_step on GitHub">pkg/grammar/ffi.blood ↗</a></div>

```blood sig
pub fn grammar.bg_matcher_step(matcher_h: u64, accepted_token: i32, mut out_bitmask: [u32]) -> i32
```

<div class="ref-item" id="grammar-bg_matcher_verify_draft"><a class="ref-name" href="#grammar-bg_matcher_verify_draft">grammar.bg_matcher_verify_draft</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/grammar/ffi.blood#L304" target="_blank" rel="noopener" title="grammar.bg_matcher_verify_draft on GitHub">pkg/grammar/ffi.blood ↗</a></div>

```blood sig
pub fn grammar.bg_matcher_verify_draft(matcher_h: u64, draft_tokens: [i32], mut out_bitmask: [u32], mut out_accepted_count: [i32]) -> i32
```

<div class="ref-item" id="grammar-bg_shadow_compare_step"><a class="ref-name" href="#grammar-bg_shadow_compare_step">grammar.bg_shadow_compare_step</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/grammar/ffi.blood#L268" target="_blank" rel="noopener" title="grammar.bg_shadow_compare_step on GitHub">pkg/grammar/ffi.blood ↗</a></div>

```blood sig
pub fn grammar.bg_shadow_compare_step(bg_mask: [u32], ref_mask: [u32], vocab_size: u32, mut out_first_diff_token: [i32]) -> i32
```

<div class="ref-item" id="grammar-bg_vocab_free"><a class="ref-name" href="#grammar-bg_vocab_free">grammar.bg_vocab_free</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/grammar/ffi.blood#L137" target="_blank" rel="noopener" title="grammar.bg_vocab_free on GitHub">pkg/grammar/ffi.blood ↗</a></div>

```blood sig
pub fn grammar.bg_vocab_free(vocab_h: u64)
```

<div class="ref-item" id="grammar-bg_vocab_last_error"><a class="ref-name" href="#grammar-bg_vocab_last_error">grammar.bg_vocab_last_error</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/grammar/ffi.blood#L149" target="_blank" rel="noopener" title="grammar.bg_vocab_last_error on GitHub">pkg/grammar/ffi.blood ↗</a></div>

```blood sig
pub fn grammar.bg_vocab_last_error(vocab_h: u64) -> i32
```

<div class="ref-item" id="grammar-bg_vocab_logits_size"><a class="ref-name" href="#grammar-bg_vocab_logits_size">grammar.bg_vocab_logits_size</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/grammar/ffi.blood#L143" target="_blank" rel="noopener" title="grammar.bg_vocab_logits_size on GitHub">pkg/grammar/ffi.blood ↗</a></div>

```blood sig
pub fn grammar.bg_vocab_logits_size(vocab_h: u64) -> u32
```

<div class="ref-item" id="grammar-bg_vocab_mask_words"><a class="ref-name" href="#grammar-bg_vocab_mask_words">grammar.bg_vocab_mask_words</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/grammar/ffi.blood#L146" target="_blank" rel="noopener" title="grammar.bg_vocab_mask_words on GitHub">pkg/grammar/ffi.blood ↗</a></div>

```blood sig
pub fn grammar.bg_vocab_mask_words(vocab_h: u64) -> u32
```

<div class="ref-item" id="grammar-bg_vocab_new"><a class="ref-name" href="#grammar-bg_vocab_new">grammar.bg_vocab_new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/grammar/ffi.blood#L119" target="_blank" rel="noopener" title="grammar.bg_vocab_new on GitHub">pkg/grammar/ffi.blood ↗</a></div>

```blood sig
pub fn grammar.bg_vocab_new(offsets: [u32], data: [u8], stop_ids: [u32], dialect: u32) -> u64
```

<div class="ref-item" id="grammar-bg_vocab_new_ex"><a class="ref-name" href="#grammar-bg_vocab_new_ex">grammar.bg_vocab_new_ex</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/grammar/ffi.blood#L124" target="_blank" rel="noopener" title="grammar.bg_vocab_new_ex on GitHub">pkg/grammar/ffi.blood ↗</a></div>

```blood sig
pub fn grammar.bg_vocab_new_ex(offsets: [u32], data: [u8], stop_ids: [u32], special_ids: [u32], logits_vocab_size: u32, flags: u32, dialect: u32) -> u64
```

<div class="ref-item" id="grammar-bg_vocab_size"><a class="ref-name" href="#grammar-bg_vocab_size">grammar.bg_vocab_size</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/grammar/ffi.blood#L140" target="_blank" rel="noopener" title="grammar.bg_vocab_size on GitHub">pkg/grammar/ffi.blood ↗</a></div>

```blood sig
pub fn grammar.bg_vocab_size(vocab_h: u64) -> u32
```


## Trait implementations

<p class="ref-impls"><code id="grammar-Eq_for_BmKey">Eq for grammar.BmKey</code> <code id="grammar-Eq_for_StrStep">Eq for grammar.StrStep</code> <code id="grammar-Hash_for_BmKey">std.Hash for grammar.BmKey</code></p>


## Files

| File | Items |
|---|---|
| [pkg/grammar/dfa/subset.blood](https://github.com/anomalyco/blood/blob/v0.0.27/pkg/grammar/dfa/subset.blood) | 0 |
| [pkg/grammar/ffi.blood](https://github.com/anomalyco/blood/blob/v0.0.27/pkg/grammar/ffi.blood) | 40 |
| [pkg/grammar/types/simd_and_str.blood](https://github.com/anomalyco/blood/blob/v0.0.27/pkg/grammar/types/simd_and_str.blood) | 0 |

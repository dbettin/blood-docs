# blood-edict

**Pure-Blood, fail-closed, `pkg/verify`-checked authorization & policy engine for [Blood](https://github.com/anomalyco/blood).**

![Blood v0.0.26](https://img.shields.io/badge/Blood-v0.0.26-991b1b)
![Capabilities: caps []](https://img.shields.io/badge/caps-%5B%5D%20(core%2Fverify%2Fmcp)-0f172a)
![Zero FFI](https://img.shields.io/badge/FFI-Zero-15803d)
![License: MIT](https://img.shields.io/badge/license-MIT-15803d)

> [!WARNING]
> **Pre-alpha (`v0.0.3`).** Tested with Blood `v0.0.26`. Blood itself has no backward compatibility before 1.0; pin `toolchain: "0.0.26"` in `workspace.blood`.

---

## What is `blood-edict`?

`blood-edict` is an embedded authorization (AuthZ) and policy engine written 100% in Blood. It answers one core backend security question — *"Can this principal perform this action on this resource right now, and why?"* — using **Cedar-style fail-closed semantics**:

- **Default deny:** Nothing is allowed unless an explicit `Permit` rule matches.
- **`Forbid` always wins:** Any matching `Forbid` rule overrides every matching `Permit` rule.
- **RBAC + ABAC + Tenant & Ownership:** Cycle-safe transitive role inheritance (`admin -> editor -> viewer`), `SameTenant`, `IsOwner`, typed attribute comparisons, JSON policy serialization (`@derive(std.Json)`), and lexical path-containment checks (`/workspace` without `..` escape or `/workspace-evil` spoofing).
- **Explainable, secret-safe decisions:** Every `Decision` lists the exact rule IDs that permitted or forbade the request and never interpolates attribute values into audit strings.

Use it for **multi-tenant SaaS APIs** (`http`), **AI coding agent / MCP tool permissions** (`mcp`), **internal services**, or **sandboxed / capability-free** runtimes.

---

## Why was it built in Blood?

Authorization libraries exist in every language, but Blood's design unlocks four properties that are difficult or impossible to combine in traditional stacks:

1. **Compiler-enforced zero capabilities (`caps: []`):** `edict`, `edict.verify`, and `edict.mcp` declare `caps: []` and zero FFI. The Blood compiler guarantees the policy engine cannot open sockets, read files, spawn processes, or touch environment variables.
2. **Compile-time effect wiring (`needs` / `provide`):** Business logic simply declares `needs { edict.Authorizer }`. Production wires `Authorizer.Static(policy)`; unit tests swap in `Authorizer.DenyAll`, `Authorizer.AllowAll`, or fixture policies with zero mocks or global state.
3. **Exhaustive finite-universe policy verification (`pkg/verify`):** Unlike runtime-only AuthZ libraries, `edict.verify` integrates with Blood's first-party `pkg/verify` model checker (`Spec.try_explore`, `verify.check`, `verify.breaks`) inside `blood test`. You can exhaustively check security invariants across a finite `Universe` (*"no cross-tenant or unscoped-tenant access"*, *"no viewer can delete invoices"*, *"no path escapes `/workspace`"*) and get a concrete failing `(Request, Decision)` counterexample whenever a rule regression slips in.
4. **Zero HashDoS surface without `.Random`:** Per-request attributes use bounded `Vec<Attr>` lookups (`MAX_ATTRS`) instead of unseeded `std.Map`, failing closed (`LimitExceeded`) when exceeded while preserving `caps: []`.

---

## Quick Setup with an AI Agent

Paste this into your coding agent:

```text
Add blood-edict from https://github.com/ahmethacibalgil/blood-edict@v0.0.3 (read AGENTS.md first). Add `edict` to dependencies (and `edict.verify` to `test_deps`), lock dependencies, and verify with a working authorization test.
```

---

## Modular Package Layout

One Git repository (`workspace.blood`) split into four focused packages plus a runnable example so you only import what you need and never pull extra capabilities or test code into production:

```text
blood-edict/
├── core/      -> `edict`         (caps: [], 0 external deps — core policy engine & linter)
├── verify/    -> `edict.verify`  (caps: [], test_deps only — pkg/verify finite-universe checker & fuzzer)
├── mcp/       -> `edict.mcp`     (caps: [], optional — pkg/mcp tool/resource/prompt gate)
├── http/      -> `edict.http`    (http caps, optional — http.App Guard middleware layer)
└── examples/  -> `saas_authz`    (standalone CLI demo, separate workspace member)
```

| Package | Path | Capabilities | When to add it |
|---|---|---|---|
| **`edict`** | `core` | `caps: []` | Always — pure core engine, `service Authorizer`, JSON serialization, static `analyze` linter |
| **`edict.verify`** | `verify` | `caps: []` | In `test_deps` — verify policy invariants, run algebra fuzzing & mutation gates in `blood test` |
| **`edict.mcp`** | `mcp` | `caps: []` | When building an MCP server (`pkg/mcp`) that gates agent tool calls |
| **`edict.http`** | `http` | `http` caps | When wrapping a `pkg/http` `service App` with fail-closed `401`/`403` JSON responses |

---

## Installation

### Via `blood pkg add`

```sh
# 1. Core policy engine (caps: [], zero grants required)
blood pkg add github:ahmethacibalgil/blood-edict@v0.0.3 --name edict --path core

# 2. Optional: policy verifier & algebra fuzzer (add as test dependency)
blood pkg add github:ahmethacibalgil/blood-edict@v0.0.3 --name edict.verify --path verify --test

# 3. Optional: MCP tool gate (caps: [], zero grants required)
blood pkg add github:ahmethacibalgil/blood-edict@v0.0.3 --name edict.mcp --path mcp

# 4. Optional: HTTP Guard middleware (requires matching caps ceiling + workspace grants; see below)
blood pkg add github:ahmethacibalgil/blood-edict@v0.0.3 --name edict.http --path http \
  --caps Clock,Fs,Net,Process,Random,Scheduler

blood pkg lock
```

> [!NOTE]
> **`edict.http` capability & workspace grant requirements:** Your consuming package must include `[.Clock, .Fs, .Net, .Process, .Random, .Scheduler]` in its `caps` (or `test_caps`), and your `workspace.blood` must grant transitive `pkg/http` capabilities:
> ```blood
> grants: [
>     Grant { via: ["edict.http", "http"], caps: [.Clock, .Fs, .Net, .Process, .Random, .Scheduler] }
>     Grant { via: ["edict.http", "http", "schedule"], caps: [.Clock] }
>     Grant { via: ["edict.http", "http", "tls"], caps: [.Fs] }
>     Grant { via: ["edict.http", "http", "tls.io"], caps: [.Fs, .Net] }
> ]
> ```

### Or directly in `package.blood`

```blood
Package {
    name: "my_service"
    deps: [
        Dep {
            name: "edict"
            source: .Git { url: "https://github.com/ahmethacibalgil/blood-edict.git", tag: "v0.0.3", path: "core" }
        }
    ]
    test_deps: [
        Dep {
            name: "edict.verify"
            source: .Git { url: "https://github.com/ahmethacibalgil/blood-edict.git", tag: "v0.0.3", path: "verify" }
        }
    ]
}
```

---

## Examples

### 1. Multi-tenant RBAC + ABAC with `service Authorizer`

```blood
fn delete_invoice(actor: edict.Principal, inv: edict.Resource) -> () needs { edict.Authorizer } fails { edict.Denied } {
    edict.enforce(edict.Request.new(move actor, "invoice:delete", move inv))?
    // Proceed only after fail-closed authorization passes.
}

test "admin can delete within tenant, suspended admin is blocked" {
    let policy = edict.PolicySet.new()
        .with_role_parent("admin", "editor")
        .with_role_parent("editor", "viewer")
        .with_rule(
            edict.Rule.permit("admin_delete")
                .for_role("admin")
                .on_action(.Exact("invoice:delete"))
                .on_resource_kind(.Exact("Invoice"))
                .when(.SameTenant)
        )
        .with_rule(
            edict.Rule.forbid("forbid_suspended")
                .when(.AttrEq { target: .Principal, key: "suspended", value: .Bool(true) })
        )

    provide { edict.Authorizer.Static(policy) } {
        let alice = edict.Principal.new("User", "alice").with_role("admin").with_tenant("acme")
        let inv = edict.Resource.new("Invoice", "inv_1").with_tenant("acme")
        delete_invoice(move alice, move inv)?
    }
}
```

### 2. Serialize & load policies as JSON (`std.Json`)

`PolicySet`, `Rule`, `Condition`, `Request`, and `Decision` all derive `std.Json`:

```blood
let raw_json = std.json.encode<edict.PolicySet>(policy)
let loaded = std.json.decode<edict.PolicySet>(raw_json)?
assert edict.analyze(loaded).is_clean()
```

### 3. Finite-universe policy verification & domain-agnostic fuzzing (`edict.verify`)

```blood
test "exhaustive finite-universe BFS checks cross-tenant isolation and role boundaries" {
    let summary = edict.verify.prove_invariants(policy, universe, [
        .CrossTenantIsolation { action: .Any, resource_kind: .Exact("Invoice") },
        .RoleNeverAllowed { role: "guest", action: .Any, resource_kind: .Exact("Invoice") },
        .RoleUnlessNeverAllowed {
            role: "viewer",
            unless_role: "admin",
            action: .Exact("invoice:delete"),
            resource_kind: .Exact("Invoice"),
        },
        .ForbidAlwaysWins,
    ])
    assert summary.proved
}

test "domain-agnostic algebra fuzzer checks forbid/order/monotonicity laws" {
    // Automatically extracts domain atoms from `policy` (or use `check_policy_algebra_in(policy, universe)`)
    let proof = edict.verify.check_policy_algebra(policy, 42u64, 200u64)
    assert proof is .Sampled { accepted: 200u64, .. }
}
```

`prove_invariants` performs an exhaustive bounded BFS over every `(principal, action, resource, context)` tuple in `universe` (up to `max_states`, default `16384`; returns `bounded: true, proved: false` if exceeded). If someone removes `.SameTenant`, `prove_invariants` returns `proved: false` with the exact concrete `Violation { invariant, request, decision }`. You can also wire `edict.verify.try_explore_policy` directly into `verify.breaks` / `verify.assert_all_break` as a fail-first mutation gate.

### 4. Static policy linting (`edict.analyze`)

Catch broken policies before deployment:

```blood
let report = edict.analyze(policy)
assert report.is_clean() // checks DuplicateRuleId, RoleCycle, VacuousMatcher, OverbroadPermit, ShadowedPermit (including transitive role inheritance)
```

### 5. Gate MCP AI agent tool calls (`edict.mcp`, `caps: []`)

```blood
let policy = edict.mcp.read_only_workspace_policy("/workspace", ["fs.read", "fs.list"])

provide { edict.Authorizer.Static(policy) } {
    // Returns .None if allowed, or .Some(mcp.Tool.Result.error(...)) if denied or arguments_raw is malformed/duplicate-key JSON
    if edict.mcp.gate_tool_call(agent, call, ["path"]) is .Some(denied) {
        let _ = session.reply_tool(call.id, move denied)
    }
}
```

### 6. Wrap a `pkg/http` application (`edict.http`)

Implement `ResourceResolver` with authoritative route/database lookups so `resource.tenant` and `resource.owner` cannot be spoofed by client headers:

```blood
provide {
    MyApi.Live,
    MyPrincipalResolver.Live,
    MyResourceResolver.Live, // or ResourceResolver.RouteOnly (no header trust)
    edict.Authorizer.Static(policy),
    edict.http.Guard,
} {
    // Unauthenticated -> 401 JSON; invalid path or unauthorized -> 403 JSON (inner App.handle is never called)
    let resp = http.call(.Get, "/invoices/acme_42")
}
```

> [!CAUTION]
> `ResourceResolver.TrustedTenantHeader("X-Verified-Tenant")` is provided only for services behind a trusted reverse proxy or API gateway that strips client-supplied headers and injects a verified tenant header. Never expose header-based tenant resolution directly to untrusted clients.

---

## Security Boundaries

- **Lexical path containment only:** `edict.is_path_under` rejects empty paths, relative paths, NUL/control bytes, backslashes, `..` root escapes, and sibling prefix spoofing (`/workspace-evil` vs `/workspace`) with `caps: []`. Symlink resolution belongs to the OS/filesystem layer (e.g. `std.sys.Fs.resolve`).
- **HTTP path hardening:** `edict.http.validate_http_path` rejects invalid UTF-8, NUL/control bytes, backslashes, malformed `%` escapes, and percent-encoded `%00`/`%2e`/`%2f`/`%5c` (case-insensitive) fail-closed before authorization so downstream URL decoders cannot smuggle traversal past lexical path rules.
- **Strict MCP JSON validation:** `edict.mcp` strictly validates RFC 8259 JSON objects, rejecting malformed JSON, non-object payloads, trailing data, duplicate top-level keys, oversized field counts, and non-scalar values for the listed `arg_keys` fail-closed (`DenyKind.InvalidInput`) before evaluation.
- **Malformed input triggers `Forbid`:** If a value inspected by a `Forbid` rule is present but has the wrong type, or is not a valid absolute path for `AttrPathUnder` / `PathUnder`, the request is denied (`DenyKind.InvalidInput`). A *missing* attribute does not match, so pair such rules with a `Permit` that requires the attribute. Scope `PathUnder` ID matchers with `on_resource_kind`, since non-path IDs count as malformed.
- **Fail-closed evaluation limits:** Exceeding `MAX_ATTRS` (128 attributes/roles per bag), `max_condition_depth` (default `32`, checked upfront so `Any`/`All`/`NoneOf` short-circuiting cannot mask deep trees), or `max_role_depth` (default `16`) immediately fails closed (`Deny(LimitExceeded)`).
- **Authentication is upstream:** `edict` authorizes an authenticated `Principal`; JWT/session signature verification happens before constructing `Principal`.
- **No secret leakage in audit reasons:** `Decision.reason` includes only rule IDs and decision classes, never attribute values.

---

## Development & Verification

```sh
blood pkg fetch
blood check
blood test
blood lint
blood build saas_authz.main -o /tmp/saas_authz && /tmp/saas_authz
```

## License

MIT — see [LICENSE](LICENSE).

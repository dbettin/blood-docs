---
title: Effects in signatures
description: A function's signature lists the outside services it uses and the errors it can raise. It can also state conditions on its arguments and result that Blood checks.
---

A function's signature says what it does besides computing its result. A caller reads it there and doesn't have to read the body, or the bodies of everything it calls.

## needs

`needs` lists the services a function uses. A service is a named set of operations that reach outside the program, such as `std.sys.Fs` for files or `std.sys.Clock` for the time. A function without `needs` can't touch them, and neither can anything it calls.

```blood
pub fn greeting() -> str needs { std.sys.Env } {
    let name = std.sys.Env.var_non_empty("NAME") ?? "world"
    "hello, $name"
}

test "a test picks the environment" {
    let vars = std.sys.EnvMap.from([("NAME", "Ada")])?
    provide { std.sys.Env.Fixed(move vars) } {
        assert greeting() == "hello, Ada"
    }
    provide { std.sys.Env.Empty } {
        assert greeting() == "hello, world"
    }
}
```

`greeting` doesn't pick where its variables come from. Its caller picks a layer, which is one implementation of the service.

From `main`, it reads the real environment. The test swaps in two with `provide`: one with `NAME` set and one empty.

Anything that calls `greeting` has to list `std.sys.Env` in its own `needs` as well. [Services](effects) explains layers, and [Providing layers](provide) explains `provide`.

## fails

`fails` lists the errors a function can raise with `fail`. Each caller handles them or lists them in its own `fails`:

```blood
pub struct TooLong { len: u64 }

pub fn short_name(s: str) -> str fails { TooLong } {
    if s.len() > 8 { fail TooLong { len: s.len() } }
    s.clone()
}

pub fn label(s: str) -> str fails { TooLong } {
    "name: ${short_name(s)?}"
}

test "fails" {
    assert label("ada")? == "name: ada"
    assert (label("bartholomew") ?? "too long") == "too long"
}
```

`?` passes the failure up to `label`'s caller, and `??` replaces it with a fallback. To handle it in place, wrap the call in [`try ... catch`](errors). A test infers its own `fails` list.

When `needs` and `fails` are both there, `needs` comes first: `-> u64 needs { std.sys.Fs } fails { std.sys.IoError }`.

## Contracts

`requires` states what must be true when the function is called. `ensures` states what must be true of the result, which its closure receives:

```blood
pub fn percent(part: u64, whole: u64) -> u64 requires whole > 0 ensures { r => r <= 100 || part > whole } {
    part * 100 / whole
}

test "contracts" {
    assert percent(1, 4) == 25
}
```

When a contract doesn't hold, the program traps: it stops and prints where it happened. A broken `requires` traps with `requires_violation` and names the caller. A broken `ensures` traps with `ensures_violation` and names the function.

Contracts work on free functions, but [not yet on trait methods](refinement-contracts#contracts-on-functions), service operations or layers.

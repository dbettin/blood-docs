---
title: Effects in signatures
description: needs lists the outside services a function uses, fails lists the errors it can raise, and requires and ensures state rules the compiler checks.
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

The caller decides which implementation, or layer, the service gets. `main` gets the real environment. The test uses `provide` to give `greeting` a fixed environment, then an empty one. A function that calls `greeting` has to list `std.sys.Env` in its own `needs`. [Effects](effects) has the full story.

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

`?` passes the failure up to `label`'s caller, and `??` replaces it with a fallback. A test infers its own `fails` list. [Errors](errors) covers `try`, `catch` and the rest.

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

A broken `requires` traps with `requires_violation` and names the caller. A broken `ensures` traps with `ensures_violation` and names the function. [Contracts on functions](refinement-contracts#contracts-on-functions) has the limits.

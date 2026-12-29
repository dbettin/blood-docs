---
title: Migration files
description: A migration file lists renames and rewrites. blood rewrite applies them everywhere your code uses those names, resolving each name the way the compiler does.
---

The renames that `blood rewrite --to` applies for each Blood release come from migration files that ship with the compiler. You can write the same kind of file to rename a function in your own code along with its callers, or to rewrite calls to an old API into a new shape. Blood lists any places it couldn't fix. It matches names the way the compiler resolves them. A local variable that happens to share an old name is left alone.

## Writing a migration file

This project has a function to rename and one to replace:

```blood show title="main.blood"
namespace shop

pub fn total_cents(prices: [u64]) -> u64 {
    let sum: u64 = 0
    for p in prices { sum += p }
    sum
}

pub fn old_tax(cents: u64) -> u64 { cents / 10 }

pub fn main() -> u8 {
    let t = total_cents([100, 250])
    if t + old_tax(t) > 0 { 0 } else { 1 }
}
```

Save the rules outside the package's folder, because every `.blood` file in the folder is compiled as part of the package:

```blood show title="../shop-1.1.blood"
Migration {
    rules: [
        .Rename { from: "shop.total_cents", to: "shop.sum_cents" }
        .Replace { pattern: r#"shop.old_tax($x)"#, to: r#"($x + 9) / 10"# }
        .Note { symbol: "shop.old_tax", message: "use shop.tax, which rounds up" }
    ]
}
```

`blood rewrite FILE` prints the diff and changes nothing:

```text
$ blood rewrite ../shop-1.1.blood
--- main.blood
+++ main.blood
@@ -1,6 +1,6 @@
 namespace shop

-pub fn total_cents(prices: [u64]) -> u64 {
+pub fn sum_cents(prices: [u64]) -> u64 {
@@ -9,10 +9,10 @@
 pub fn main() -> u8 {
-    let t = total_cents([100, 250])
-    if t + old_tax(t) > 0 { 0 } else { 1 }
+    let t = sum_cents([100, 250])
+    if t + (t + 9) / 10 > 0 { 0 } else { 1 }
 }

notes (not edited automatically):
  main.blood:13:12: shop.old_tax: use shop.tax, which rounds up

1 file would change, 1 note. Nothing written (re-run with --apply).
```

Calls in other files and in tests are renamed as well. The call `old_tax(t)` has no `shop.` in front, but it matched the pattern `shop.old_tax($x)` because Blood compares what the names refer to.

Add `--apply` to write the changes. It refuses to run when Git has uncommitted changes, so that you can always see and undo its edits. To skip that check, pass `--allow-dirty`. `--in DIR` limits the edits to one folder.

## The rules

| Rule | Does |
|---|---|
| `.Rename { from, to }` | Renames a public item and every use of it. If the item is in your workspace, its definition moves too |
| `.Replace { pattern, to }` | Rewrites each expression that matches `pattern`. `$x`, `$y` and so on stand for any expression and carry over to `to` |
| `.Note { symbol, message }` | Changes nothing, and prints `message` next to every use of `symbol` |
| `.Pass { name: "NAME" }` | Runs one of the built-in passes that `blood rewrite --list` shows |

A rule can add `origin:` to say where the old name lives: `.Workspace` for your own code, `.Std`, `.Blood` for the packages that ship with Blood, or `.Git` for a Git dependency. When you rename something you don't own (say, a dependency function that was renamed upstream), Blood changes only your calls to it.

Whatever order you list the rules in, Blood runs renames and notes first, then replacements, then passes. Write `.Replace` patterns with the new names, because they run against the renamed code.

Blood won't rename a method like `cart.Cart.total` when code calls it as `c.total()`, because it can't yet tell which type the receiver has. Instead the command names the call and writes nothing. Rename the method yourself, or change the call to `Cart.total(c)` and run it again.

## Shipping a file with a library

If you publish a package and rename part of its API, put a migration file in the release with `origin: .Git` on each rule:

```blood show title="migrations/to-0.2.0.blood"
Migration {
    to: "0.2.0"
    rules: [
        .Rename { from: "money.parse_amount", to: "money.parse", origin: .Git }
        .Note { symbol: "money.parse_loose", message: "removed; use money.parse and handle Malformed", origin: .Git }
    ]
}
```

Your users run it before they upgrade, because Blood has to resolve the old names to find them. Once `money.parse_amount` is gone from the dependency, their code no longer compiles, and `blood rewrite` stops at the first unknown name:

```sh
blood rewrite money-0.2.0.blood --apply   # still on money 0.1.0
# change the Dep's tag to v0.2.0 in package.blood, then:
blood pkg update money
```

Keep the file somewhere that isn't part of the user's package, or it won't compile. Blood's own files for each release are in [`releases/migrations`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/releases/migrations).

The `to` field names the version the file brings code up to. With `bridge: true`, `blood rewrite --to` stops at that release before it applies later ones. `--to` can also read names that a release removed. A file you pass yourself can't.

## Limits

- `blood rewrite` with a file, `--pass` or `--to` runs on Linux and macOS. On Windows it exits with status 2.
- If the new name of a `.Rename` already exists, Blood can't move the definition. It says so in a note and still points every caller at the existing item. Read the notes before you add `--apply`, and run `blood check` afterwards.
- Your rules don't edit `package.blood`. If a rename moves code into a package you don't depend on yet, add it with `blood pkg add`. Only `--to` raises the `toolchain:` pin (unless you pass `--in`), and the `drop-batches` pass removes `batches:` entries that do nothing.

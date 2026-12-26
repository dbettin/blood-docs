---
title: Migration files
description: A migration file lists renames and rewrites, and blood rewrite applies them to every place your code uses those names, checked by the compiler.
---

`blood rewrite --to` applies the renames each Blood release needs, and it reads them from migration files that ship with the compiler. You can write the same kind of file yourself. Blood then renames a function in your code and updates every caller, rewrites calls to an old API into a new shape, and lists the places it couldn't fix on its own. It matches names the way the compiler resolves them, so a local variable that happens to share an old name is left alone.

## A first file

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

The rename moved the definition and updated the call, and does the same in other files and in tests. The call written as `old_tax(t)` matched the pattern `shop.old_tax($x)` because the pattern is matched against what the name means, not how it's spelled. Add `--apply` to write the changes. It refuses to run when Git has uncommitted changes, so you can always see and undo what it did. `--allow-dirty` turns that check off, and `--in DIR` limits the edits to one folder.

## The rules

| Rule | Does |
|---|---|
| `.Rename { from, to }` | Renames a public item and every use of it. If the item is in your workspace, its definition moves too |
| `.Replace { pattern, to }` | Rewrites each expression that matches `pattern`. `$x`, `$y` and so on stand for any expression and carry over to `to` |
| `.Note { symbol, message }` | Changes nothing, and prints `message` next to every use of `symbol` |
| `.Pass { pass: "NAME" }` | Runs one of the built-in passes that `blood rewrite --list` shows |

A rule can add `origin:` to say where the old name lives: `.Workspace` for your own code, `.Std`, `.Blood` for the packages that ship with Blood, or `.Git` for a Git dependency. A rename of something you don't own, such as a function in a dependency that was renamed upstream, changes only your calls to it.

Blood runs the rules in a fixed order whatever order you list them in: renames and notes first, then replacements against the renamed code, then passes. So a `.Replace` pattern uses the new names.

Renaming a method such as `cart.Cart.total` is blocked when code calls it as `c.total()`, because Blood can't yet tell which type the receiver has. It writes nothing and names the call, so rename those by hand or call the method as `Cart.total(c)` first.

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

Users run it while they're still on the old version, because Blood has to resolve the old names to find them. Once `money.parse_amount` is gone from the dependency, the code no longer compiles and `blood rewrite` stops at the first unknown name:

```sh
blood rewrite money-0.2.0.blood --apply   # still on money 0.1.0
# change the Dep's tag to v0.2.0 in package.blood, then:
blood pkg update money
```

Keep the file somewhere that isn't part of the user's package, or it won't compile. Blood's own files for each release are in [`releases/migrations`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/releases/migrations) and make good examples. `to` names the version the file brings code up to, and `bridge: true` makes `blood rewrite --to` stop at that release before applying later ones. `--to` can also read names a release removed, which a file you pass yourself can't.

## Limits

- `blood rewrite` with a file, `--pass` or `--to` runs on Linux and macOS. On Windows it exits with status 2.
- If the new name of a `.Rename` already exists, Blood can't move the definition and says so in a note, but it still points every caller at the existing item. Read the notes before you add `--apply`, and run `blood check` afterwards.
- It doesn't edit `package.blood`. If a rename moves code into a package you don't depend on yet, add it with `blood pkg add`.

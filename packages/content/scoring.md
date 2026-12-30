---
title: How scores work
description: Every package gets a score out of 100 from facts anyone can check in its source, and a separate star rating from the people who use this site.
---

Both numbers are on the package's page. They're kept apart because a well-documented package isn't always a well-liked one.

<div class="two-nums">
<div class="num-card"><span class="num-kind">Score, 0 to 100</span><b>From the source</b><p>Seven checks read the package's files. Every package is scored by the same rule, and you can check each line yourself.</p><a href="#the-score">How it adds up</a></div>
<div class="num-card"><span class="num-kind">Rating, 1 to 5 stars</span><b>From people</b><p>Visitors to this site give these. Every package starts with none, and ratings never change the score.</p><a href="#ratings">How ratings work</a></div>
</div>

## The score

The score is the sum of seven checks, run on the package's files at the commit shown on its page. Every package is scored by the same rule. Nobody adjusts a score by hand.

{{SCORE_PARTS}}

| Check | Points | How it's counted |
|---|---|---|
| README | 15 | 15 for a README of 50 words or more, outside code blocks. 5 for a shorter one. |
| Doc comments | 30 | The share of public items with a `///` comment just above them, times 30, rounded. |
| Tests | 20 | 10 for any `test "..."` block. 20 when there is at least one test for every ten public items. |
| Example | 10 | An `examples` folder, or a `blood` code block in the README. |
| Release tag | 10 | The repository has a version tag such as `v0.1.0`. Blood's own packages use the release tag. When the newest tag is older than the code shown here, the install command pins the commit instead, so you get the code the page describes. |
| License | 10 | GitHub recognises a license. |
| Recent | 5 | The last commit is 180 days old or newer. |

A public item is a line starting `pub` followed by `fn`, `struct`, `enum`, `const`, `trait`, `service`, `layer`, `type`, `union` or `effect`, after any attributes such as `@derive(...)`. Fields inside a struct don't count. Tests are counted in every `.blood` file, including `*_tests.blood`. Items in test files aren't counted.

Each package page shows the seven lines with what each check found, for example "70 of 71 public items have a /// comment".

### What the score doesn't say

The scorer never compiles the package, so a package with a high score may not even build with the current Blood. The score can't tell you if the code is correct, fast or safe either. A good package can also score low because its author keeps docs elsewhere.

Community pages show GitHub stars, but they don't count toward the score. Stars mostly measure how long a repository has been public.

Blood's own packages are measured the same way. A folder of Blood's repository such as `sql` is scored as a whole, together with `sql.pg` and `sql.sqlite` inside it.

## Ratings

Anyone can give a package one to five stars on its page. Ratings start empty: every package showed "No ratings yet" when this site opened, and none were added by hand or carried over from anywhere else.

- Each browser can rate a package once. If you rate it again, the new rating replaces the old one.
- The page shows the average and how many people rated. Below three ratings it shows the count only.
- Ratings never change the score.
- One address can send at most 30 ratings an hour.
- Ratings are stored on this site's server along with a random id that your browser makes. You don't need an account, and the site sets no cookie.

This is mostly an honor system. Someone who wants to can clear their browser storage and rate twice, within that limit. Don't rely much on a rating with only a few votes.

## Where the facts come from

Blood's own packages are read from Blood's repository at the `v0.0.26` tag. Their descriptions, categories and "early" marks come from `pkg/README.md` at that tag. So does the list of unaudited cryptography packages: the ones its warning names, and every package it lists under Cryptography. A package that depends on one of those is marked unaudited too.

To find community packages, the site runs GitHub code searches for `package.blood` files and repository searches for Blood topics and README text. It also reads every GitHub link in three awesome-blood lists, including [the one HOL keeps](https://github.com/hashgraph-online/awesome-blood). Each repository's default branch is cloned and read as text. Forks and archived repositories are left out. So are repositories that hold a copy of Blood, more than 100 packages or more than 200 MB of Blood and Markdown files. Folders of examples, tests, benchmarks, templates, demos, exercises and other practice code are left out too. A program in a subfolder, such as a repository's own tools, isn't listed and doesn't count toward the 100; a program at the root is listed, marked "app".

The tools that gather the data and build this site are written in Blood. Their source is next to the site.

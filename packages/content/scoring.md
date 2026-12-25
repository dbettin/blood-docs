---
title: How scores work
description: Every package gets a score out of 100 from facts anyone can check in its source, and a separate star rating from the people who use this site.
---

A package page shows two numbers, kept apart so you can tell a well-documented package from a well-liked one.

<div class="two-nums">
<div class="num-card"><span class="num-kind">Score, 0 to 100</span><b>From the source</b><p>Seven checks read from the package's files. Same rule for every package, and you can check each line.</p><a href="#the-score">How it adds up</a></div>
<div class="num-card"><span class="num-kind">Rating, 1 to 5 stars</span><b>From people</b><p>Given by visitors to this site. Starts empty, and never changes the score.</p><a href="#ratings">How ratings work</a></div>
</div>

## The score

The score adds up seven checks. Each one reads the package's files at the commit shown on its page, with the same rule for every package. Nothing is weighted by hand and no package gets extra points.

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

Each package page lists the seven lines with what was found, such as "70 of 71 public items have a /// comment".

### What the score doesn't say

The score can't tell you whether the code is correct, fast or safe. It doesn't compile the package. A package can score well and still not build with the current Blood, or be a good package with a low score because its author keeps docs elsewhere.

GitHub stars are shown on community pages but don't count. They mostly measure how long a repository has been public.

Blood's own packages are measured the same way. A folder of Blood's repository such as `sql` is scored as a whole, together with `sql.pg` and `sql.sqlite` inside it.

## Ratings

Anyone can give a package one to five stars on its page. Ratings start empty: every package showed "No ratings yet" when this site opened, and none were added by hand or carried over from anywhere else.

- One rating per package per browser. Rating again replaces your earlier rating.
- The page shows the average and how many people rated. Below three ratings it shows the count only.
- Ratings never change the score.
- One address can send at most 30 ratings an hour.
- They are stored on this site's server, with a random id your browser makes. No account and no cookie.

This is mostly an honor system. Someone who wants to can clear their browser storage and rate twice, within that limit, so read a rating with a few votes as a hint, not a verdict.

## Where the facts come from

Blood's own packages are read from Blood's repository at the `v0.0.21` tag. Their descriptions, categories and "early" marks come from `pkg/README.md` there, and so does the list of unaudited cryptography packages. A package that depends on one of those is marked unaudited too.

Community packages are found with GitHub's code search for `package.blood` files, repository searches for Blood topics and README text, and the community lists in awesome-blood. Each repository's default branch is cloned and read as text. Forks, archived repositories and repositories with more than 40 packages are left out, and so are folders of examples, tests, benchmarks, templates, demos, exercises and other practice code. A program in a subfolder, such as a repository's own tools, isn't listed; a program at the root is, marked "app".

The tools that gather the data and build this site are written in Blood. Their source is next to the site.

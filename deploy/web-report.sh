#!/bin/sh
# usage: deploy/web-report.sh   Run from the site folder by the blood-web job, after CI ran on
# blood-web's newest commit. Reads RESULT (success or failure), OLD, NEW and RUN_URL, and for a
# success the new pin in blood-web.patch. A success force-pushes the pin to one branch and opens
# or updates its pull request; a failure opens or updates an issue. With DRY_RUN=1 it only prints
# what it would do.
set -eu

branch=follow-blood-web
title_fail="The sites don't build on blood-web's newest commit"
short=$(printf '%.7s' "$NEW")

do_it() { if [ -n "${DRY_RUN:-}" ]; then echo "would run: $*"; else "$@"; fi; }

changes=$(gh api "repos/anomalyco/blood-web/compare/$OLD...$NEW" \
  --jq '.commits[] | "- [`\(.sha[0:7])`](\(.html_url)) \(.commit.message | split("\n")[0])"')
issue=$(gh issue list --state open --search "in:title \"$title_fail\"" --json number,title \
  --jq "map(select(.title == \"$title_fail\")) | .[0].number // empty")

if [ "$RESULT" = success ]; then
  body="Moves blood-web from \`$(printf '%.7s' "$OLD")\` to \`$short\`, its newest commit. [CI passed on it]($RUN_URL): every test, doc example and API example, the site build and the smoke test.

What changed in blood-web:

$changes"
  git switch -q -C "$branch"
  git apply blood-web.patch
  git -c user.name=github-actions -c user.email=41898282+github-actions[bot]@users.noreply.github.com \
    commit -q -am "Build the sites with blood-web $short" -m "$changes"
  do_it git push -q -f origin "$branch"
  pr=$(gh pr list --head "$branch" --state open --json number --jq '.[0].number // empty')
  if [ -n "$pr" ]; then
    do_it gh pr edit "$pr" --title "Build the sites with blood-web $short" --body "$body"
  else
    do_it gh pr create --head "$branch" --title "Build the sites with blood-web $short" --body "$body"
  fi
  if [ -n "$issue" ]; then do_it gh issue comment "$issue" --body "CI passes on blood-web \`$short\`; see the pull request from \`$branch\`." && do_it gh issue close "$issue"; fi
elif [ -n "$issue" ]; then
  # The job runs daily, so say so only once per blood-web commit.
  gh issue view "$issue" --json body,comments --jq '[.body] + [.comments[].body] | join(" ")' | grep -q "\`$short\`" ||
  do_it gh issue comment "$issue" --body "[CI still fails]($RUN_URL) on blood-web \`$short\`."
else
  do_it gh issue create --title "$title_fail" --assignee "${GH_REPO%%/*}" --body "[CI fails]($RUN_URL) with blood-web pinned to \`$short\`, its newest commit. The sites stay on \`$(printf '%.7s' "$OLD")\` until it's fixed.

What changed in blood-web since the pin:

$changes

Fix the sites or pin an earlier commit with \`sh deploy/web-bump.sh REV\`. This issue closes once CI passes on a newer commit."
fi

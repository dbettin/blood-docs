#!/bin/sh
# Opens an issue when the live site isn't on Blood's newest release, and closes it once it is.
# With DRY_RUN=1 it only prints what it would do.
set -eu

site=${SITE:-https://blood-docs.exe.xyz}
blood=anomalyco/blood
# The server checks hourly and an update takes a while, so give it three hours.
grace=$((3 * 60 * 60))
title="The site is behind Blood's newest release"

do_it() { if [ -n "${DRY_RUN:-}" ]; then echo "would run: gh $1 $2"; else gh "$@"; fi; }

newest=${NEWEST:-$(gh release view -R "$blood" --json tagName --jq .tagName)}
published=$(gh release view "$newest" -R "$blood" --json publishedAt --jq '.publishedAt | fromdate')
page=$(curl -fsS --retry 3 --max-time 60 "$site/")
live=$(printf '%s' "$page" | sed -n 's/.*class="version"[^>]*>\(v[0-9.]*\)<.*/\1/p' | head -n 1)
[ -n "$live" ] || { echo "no version on $site"; exit 1; }
open=$(gh issue list --state open --search "in:title \"$title\"" --json number,title --jq "map(select(.title == \"$title\")) | .[0].number // empty")

echo "live $live, newest $newest, open issue: ${open:-none}"
if [ "$live" = "$newest" ]; then
  if [ -n "$open" ]; then do_it issue close "$open" --comment "The site is on $live now."; fi
elif [ $(($(date +%s) - published)) -lt "$grace" ]; then
  echo "$newest is less than three hours old; waiting"
elif [ -z "$open" ]; then
  do_it issue create --title "$title" --assignee "${GH_REPO%%/*}" --body "$site shows Blood $live, and $newest is out.

An example on the site probably doesn't work on $newest. The server's log names it:

    sudo journalctl -u blood-docs-release -n 40

Fix the example, push, and deploy. This issue closes once the site catches up."
fi

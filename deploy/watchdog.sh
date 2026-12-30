#!/bin/sh
# Checks that every job keeping the site current still runs. For each check that fails it opens
# an issue assigned to the repo owner, and it closes that issue once the check passes again.
# With DRY_RUN=1 it only prints what it would do.
set -eu

site=${SITE:-https://blood-docs.exe.xyz}
repo=${GH_REPO:?set GH_REPO}
owner=${repo%%/*}
now=$(date +%s)
hours() { echo $(($1 * 60 * 60)); }

do_it() { if [ -n "${DRY_RUN:-}" ]; then echo "would run: gh $1 $2 ($3 $4)"; else gh "$@"; fi; }

# report TITLE OK BODY: open an issue when OK is empty, close it when OK is set.
report() {
  title=$1 ok=$2 body=$3
  open=$(gh issue list -R "$repo" --state open --search "in:title \"$title\"" --json number,title \
    --jq "map(select(.title == \"$title\")) | .[0].number // empty")
  if [ -n "$ok" ]; then
    echo "ok: $ok"
    if [ -n "$open" ]; then do_it issue close "$open" --comment "Fixed: $ok"; fi
  else
    echo "FAIL: $title"

    if [ -z "$open" ]; then do_it issue create --title "$title" --assignee "$owner" --body "$body"; fi
  fi
}

age() { echo $((now - $(date -d "$1" +%s))); }

# 1. The server moves the site to each Blood release within an hour, unless an example breaks.
newest=$(gh release view -R anomalyco/blood --json tagName --jq .tagName)
published=$(gh release view "$newest" -R anomalyco/blood --json publishedAt --jq .publishedAt)
live=$(curl -fsS --retry 3 --max-time 60 "$site/" | sed -n 's/.*class="version"[^>]*>\(v[0-9.]*\)<.*/\1/p' | head -n 1)
ok=
if [ "$live" = "$newest" ] || [ "$(age "$published")" -lt "$(hours 3)" ]; then ok="the site shows Blood ${live:-?}, newest is $newest"; fi
report "The site is behind Blood's newest release" "$ok" "$site shows Blood ${live:-nothing}, and $newest is out.

An example on the site probably doesn't work on $newest. The server's log names it:

    sudo journalctl -u blood-docs-release -n 40

Fix the example, push, and deploy. This issue closes once the site catches up."

# 2. The docs writer updates the \"Docs writer status\" issue on every run, every 6 hours.
seen=$(gh issue list -R "$repo" --state open --search 'in:title "Docs writer status"' --json title,updatedAt \
  --jq 'map(select(.title == "Docs writer status")) | .[0].updatedAt // empty')
ok=
if [ -n "$seen" ] && [ "$(age "$seen")" -lt "$(hours 13)" ]; then ok="the docs writer last reported at $seen"; fi
report "The docs writer stopped running" "$ok" "The docs writer runs every 6 hours and updates the \"Docs writer status\" issue each time. Its last update was ${seen:-never}, so it has missed at least two runs.

Check that its schedule is still turned on, and start one run by hand. This issue closes after its next report."

# 3. The server rescans GitHub for community packages every hour.
made=$(curl -fsS --compressed --retry 3 --max-time 60 "$site/packages/" | sed -n 's/.*datetime="\([^"]*\)".*/\1/p' | head -n 1)
ok=
if [ -n "$made" ] && [ "$(age "$made")" -lt "$(hours 6)" ]; then ok="the package list was scanned at $made"; fi
report "The package list stopped refreshing" "$ok" "$site/packages/ was last scanned from GitHub at ${made:-an unknown time}. The server rescans every hour.

Its log says why it stopped. An expired or revoked GitHub token is the usual cause:

    sudo journalctl -u blood-packages-refresh -n 40

This issue closes after the next scan."

# 4. The \"Follow blood-web\" workflow runs daily, once it is on the default branch.
if gh api "repos/$repo/actions/workflows/blood-web.yml" >/dev/null 2>&1; then
  ran=$(gh run list -R "$repo" --workflow blood-web.yml --limit 1 --json createdAt --jq '.[0].createdAt // empty')
  # Before its first run, count from the day the workflow was added.
  since=${ran:-$(gh api "repos/$repo/actions/workflows/blood-web.yml" --jq .created_at)}
  ok=
  if [ "$(age "$since")" -lt "$(hours 49)" ]; then ok="Follow blood-web last ran at ${ran:-never, added $since}"; fi
  report "Follow blood-web stopped running" "$ok" "The daily \"Follow blood-web\" workflow last ran at ${ran:-never}.

GitHub turns off scheduled workflows after 60 days without a commit. Open it in the Actions tab, turn it back on if needed, and run it by hand. This issue closes after its next run."
else
  echo "skip: blood-web.yml isn't on the default branch yet"
fi


# 5. The server writes /disk.json every 15 minutes. The docs and package sites share its disk,
# and a package scan builds a second copy of the package site before swapping it in.
gb() { awk -v b="$1" 'BEGIN { printf "%.1f GB", b / 1e9 }'; }
disk=$(curl -fsS --retry 3 --max-time 60 "$site/disk.json" || true)
checked=$(printf '%s' "$disk" | jq -r '.checked // empty' 2>/dev/null || true)
ok= body=
if [ -z "$checked" ] || [ "$(age "$checked")" -ge "$(hours 2)" ]; then
  body="$site/disk.json was last written at ${checked:-an unknown time}. The server writes it every 15 minutes:

    systemctl status blood-docs-disk.timer blood-docs-disk.service

This issue closes once it's written again."
else
  free=$(printf '%s' "$disk" | jq .free)
  left=$(( free - $(printf '%s' "$disk" | jq .scan_needs) ))
  if [ "$left" -ge 1000000000 ]; then
    ok="$(gb "$free") free on the server, $(gb "$left") once a package scan is under way"
  else
    body="The server has $(gb "$free") free. The next package scan builds a copy of the package site before swapping it in, which leaves $(gb "$left"). Below 1 GB, a scan or a playground build can fail, and both sites share the disk.

See what is using it:

    sudo du -sh /var/lib/blood-packages/* /var/lib/blood-docs/state/* | sort -h

This issue closes once there is room again."
  fi
fi
report "The server is running out of disk space" "$ok" "$body"

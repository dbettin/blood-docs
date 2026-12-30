#!/bin/sh
# usage: deploy/api-coverage.sh VERSION [API_DIFF]   Run from the site folder when the docs move to a
# new Blood release. Lists every public item the release added or changed, from its api-diff.txt
# (downloaded from the GitHub release unless API_DIFF names a file), and fails when one isn't
# mentioned on a written page. The changelog and the generated reference don't count: a release
# isn't documented until each change is on the page a reader would look for it.
#
# An item counts as mentioned when a page under content/ or packages/content/ (other than
# releases.md and changelog.md) names it in full, such as `tls.awslc.Live`, or by its last two
# parts, such as `Server.with_session`. An item left out on purpose goes in
# data/api-coverage-skip.txt with the reason, one per line: `ui.engine.WHEEL_NOTCH  # engine
# internal`. A line `ui.engine.*` skips everything under ui.engine.
set -eu

version=${1:?usage: deploy/api-coverage.sh VERSION [API_DIFF]}
diff_file=${2:-}
skip=data/api-coverage-skip.txt
tmp=$(mktemp -d); trap 'rm -rf "$tmp"' EXIT

if [ -z "$diff_file" ]; then
  diff_file=$tmp/api-diff.txt
  curl -fsSL "https://github.com/anomalyco/blood/releases/download/v$version/api-diff.txt" -o "$diff_file"
fi

# The first dotted name on each `+ ` line of the Changed and Added sections.
awk '
  /^## / { keep = ($2 == "Changed" || $2 == "Added"); next }
  keep && /^\+ / {
    for (i = 2; i <= NF; i++) {
      w = $i; sub(/[<(:{,].*/, "", w)
      if (w ~ /^[A-Za-z_][A-Za-z0-9_]*(\.[A-Za-z_][A-Za-z0-9_]*)+$/) { print w; break }
    }
  }' "$diff_file" | sort -u > "$tmp/items"

find content packages/content -name '*.md' ! -name releases.md ! -name changelog.md \
  -exec cat {} + > "$tmp/pages"

missing=0; total=0
while read -r item; do
  total=$((total + 1))
  if [ -f "$skip" ] && sed 's/#.*//' "$skip" | awk -v i="$item" '
      { for (f = 1; f <= NF; f++) { p = $f
          if (p == i) found = 1
          if (p ~ /\.\*$/ && index(i, substr(p, 1, length(p) - 1)) == 1) found = 1 } }
      END { exit !found }'; then
    continue
  fi
  short=$(printf '%s\n' "$item" | awk -F. '{ print $(NF-1) "." $NF }')
  if grep -qF -- "$item" "$tmp/pages" || grep -qE -- "(^|[^A-Za-z0-9_.])$(printf '%s' "$short" | sed 's/\./\\./g')([^A-Za-z0-9_]|$)" "$tmp/pages"; then
    continue
  fi
  # A method of a type that's new in this release is covered by a page about the type. A new
  # method on an older type has to be named itself.
  owner=${item%.*}
  case "${owner##*.}" in [A-Z]*)
    if grep -qxF -- "$owner" "$tmp/items" && grep -qF -- "$owner" "$tmp/pages"; then continue; fi ;;
  esac
  [ "$missing" -gt 0 ] || echo "Not on any written page (document each, or add it to $skip with the reason):"
  echo "  $item"
  missing=$((missing + 1))
done < "$tmp/items"

if [ "$missing" -gt 0 ]; then
  echo "api-coverage: $missing of $total added or changed items in Blood $version have no page"
  exit 1
fi
echo "api-coverage: all $total added or changed items in Blood $version are on a page or skipped with a reason"

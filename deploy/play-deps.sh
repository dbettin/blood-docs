#!/bin/sh
# usage: deploy/play-deps.sh [BLOOD]   Run as the user the docs server runs as, from the repository root.
# The server builds playground programs offline (BLOOD_OFFLINE=1), so the packages of Blood's own
# that /api/build lets a program add (X-Blood-Deps, the list in pkg/docslib/play.blood) are fetched
# into that user's cache here. Run it again whenever the server moves to another Blood release.
set -eu
blood=${1:-${BLOOD:-blood}}
names=$(sed -n '/^pub const PLAY_DEPS/,/^]/p' pkg/docslib/play.blood | grep -o '"[a-z0-9_]*"' | tr -d '"')
dir=$(mktemp -d); trap 'rm -rf "$dir"' EXIT
{
  echo 'Package {'
  echo '    name: "playdeps"'
  echo '    deps: ['
  for n in $names; do echo "        Dep { name: \"$n\", source: .Blood }"; done
  echo '    ]'
  echo '}'
} > "$dir/package.blood"
echo 'namespace playdeps' > "$dir/playdeps.blood"
(cd "$dir" && BLOOD_OFFLINE= "$blood" pkg lock)
echo "fetched $(echo $names | wc -w) packages for $("$blood" --version | cut -d' ' -f1-2)"

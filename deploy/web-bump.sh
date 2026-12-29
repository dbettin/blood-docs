#!/bin/sh
# usage: deploy/web-bump.sh [REV]   Run from the site folder, with blood on the PATH.
# Pins blood-web to REV, or to the newest commit on its default branch, in every package file and in
# package.lock. Prints the old and new commit, or nothing when the pin is already there.
set -eu

url=https://github.com/anomalyco/blood-web.git
files="apps/docsbuild/package.blood apps/pkgsbuild/package.blood pkg/pagelib/package.blood"

old=$(sed -n 's/.*blood-web\.git", rev: "\([0-9a-f]*\)".*/\1/p' $files | sort -u)
[ "$(printf '%s\n' "$old" | wc -l)" -eq 1 ] || { echo "the package files pin different blood-web commits: $old" >&2; exit 1; }
new=${1:-$(git ls-remote "$url" HEAD | head -n 1 | cut -f1)}
[ -n "$new" ] || { echo "can't read blood-web's default branch" >&2; exit 1; }
[ "$new" = "$old" ] && exit 0

sed -i "s/$old/$new/g" $files
blood pkg lock > /dev/null
echo "$old $new"

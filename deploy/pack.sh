#!/bin/sh
# usage: deploy/pack.sh [OUT]   Run from the repository root. Builds the programs and packs them
# with the site's files into OUT (default deploy.tar.xz), for deploy/setup.sh to install.
set -eu
out=${1:-deploy.tar.xz}; dir=$(mktemp -d); trap 'rm -rf "$dir"' EXIT
mkdir "$dir/bin" "$dir/site"
for p in docsbuild docsgen docsmcp docsrelease docsverify; do
  blood build "$p.main" -o "$dir/bin/$p"; strip "$dir/bin/$p"
done
# apps/, pkg/ and the package site's own pages go along because View source shows them, and
# blood.json, community.json and the API indexes because the sidebar and the Reference page list the
# packages in them. The pages link the names of items in Blood's own packages, which come from the
# package site's reference.
{ git ls-files | grep -v -E '^(packages|deploy|\.github)/|^(workspace\.blood|package\.lock)$'; git ls-files packages/assets/pkgs.js packages/content packages/data/blood.json packages/data/community.json 'packages/gen/api/*/index.json' packages/home.html; echo packages/gen/pkg/index.json; } | tar c -T - | tar x -C "$dir/site"
tar -C "$dir" -c bin site | xz -9e -T0 > "$out"
ls -l "$out"

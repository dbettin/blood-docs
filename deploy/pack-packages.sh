#!/bin/sh
# usage: deploy/pack-packages.sh [OUT]   Run from the repository root. Builds the package site's
# programs and pages and packs them into OUT (default pk-up.tar) with what its hourly job needs,
# catalog included: the install on the server rebuilds the pages with it.
set -eu
out=${1:-pk-up.tar}; dir=$(mktemp -d); trap 'rm -rf "$dir"' EXIT
mkdir "$dir/up"
for p in vials refresh; do (cd "apps/$p" && blood build "$p.main" -o "$dir/up/$p"); done
blood build refresh.build.main -o "$dir/up/catalog"
BASE=/packages "$dir/up/catalog" packages "$dir/dist"
strip "$dir"/up/vials "$dir"/up/refresh "$dir"/up/catalog
cp deploy/blood-packages*.* "$dir/up/"
tar -C "$dir/dist" --zstd -cf "$dir/up/dist.tar.zst" .
# The job builds the site away from the repository, so the files both sites use go along in shared/.
mkdir -p "$dir/site/shared/gen/std" "$dir/site/shared/assets" "$dir/site/shared/examples"
(cd packages && cp -r assets content data gen home.html "$dir/site/")
cp -r assets/fonts assets/site.css assets/reference.js assets/blood.svg assets/favicon.svg assets/hemo-mark.png assets/hemo.js assets/hemo.wasm assets/keys.js assets/source.js "$dir/site/shared/assets/"
cp gen/std/index.json "$dir/site/shared/gen/std/"
cp -r examples/api "$dir/site/shared/examples/"
tar -C "$dir/site" --zstd -cf "$dir/up/site.tar.zst" .
tar -C "$dir/up" -cf "$out" .
ls -l "$out"

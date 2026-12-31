#!/bin/sh
# usage: deploy/pack-sites.sh [OUT]   Builds the docs sites hemopedia makes for the server's SITES,
# each from its own repository with its own build script, and packs them into OUT (default
# sites.tar.xz) for deploy/setup.sh: bloody-mcp-docs (mcp.blooddocs.dev) and hemopedia-docs
# (hemopedia.blooddocs.dev). HEMOPEDIA_REF and SDK_REF pick the commits (default main). Needs
# blood and Clang, like the rest of the site.
set -eu
out=$(cd "$(dirname "${1:-sites.tar.xz}")" && pwd)/$(basename "${1:-sites.tar.xz}")
dir=$(mktemp -d); trap 'rm -rf "$dir"' EXIT
git clone -q https://github.com/dbettin/hemopedia "$dir/hemopedia"
git -C "$dir/hemopedia" checkout -q "${HEMOPEDIA_REF:-main}"
(cd "$dir/hemopedia" && blood pkg fetch >/dev/null && blood build hemopedia.cli.main -o "$dir/hemopedia-bin" >/dev/null)
git clone -q https://github.com/dbettin/bloody-mcp "$dir/bloody-mcp"
git -C "$dir/bloody-mcp" checkout -q "${SDK_REF:-main}"
(cd "$dir/bloody-mcp" && blood pkg fetch >/dev/null)
mkdir "$dir/out"
HEMOPEDIA="$dir/hemopedia-bin" "$dir/bloody-mcp/site/build.sh" "$dir/out/bloody-mcp-docs"
HEMOPEDIA="$dir/hemopedia-bin" "$dir/hemopedia/docs/build.sh" "$dir/out/hemopedia-docs"
tar -C "$dir/out" -c bloody-mcp-docs hemopedia-docs | xz -9e -T0 > "$out"
ls -l "$out"

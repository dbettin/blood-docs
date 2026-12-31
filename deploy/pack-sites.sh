#!/bin/sh
# usage: deploy/pack-sites.sh [OUT]   Builds the docs sites Bloodroot makes for the server's SITES,
# each from its own repository with its own build script, and packs them into OUT (default
# sites.tar.xz) for deploy/setup.sh: bloody-mcp-docs (mcp.blooddocs.dev) and bloodroot-docs
# (bloodroot.blooddocs.dev). BLOODROOT_REF and SDK_REF pick the commits (default main). Needs
# blood and Clang, like the rest of the site.
set -eu
out=$(cd "$(dirname "${1:-sites.tar.xz}")" && pwd)/$(basename "${1:-sites.tar.xz}")
dir=$(mktemp -d); trap 'rm -rf "$dir"' EXIT
git clone -q https://github.com/dbettin/blood-root "$dir/bloodroot"
git -C "$dir/bloodroot" checkout -q "${BLOODROOT_REF:-main}"
(cd "$dir/bloodroot" && blood pkg fetch >/dev/null && blood build bloodroot.cli.main -o "$dir/bloodroot-bin" >/dev/null)
git clone -q https://github.com/dbettin/bloody-mcp "$dir/bloody-mcp"
git -C "$dir/bloody-mcp" checkout -q "${SDK_REF:-main}"
(cd "$dir/bloody-mcp" && blood pkg fetch >/dev/null)
mkdir "$dir/out"
BLOODROOT="$dir/bloodroot-bin" "$dir/bloody-mcp/site/build.sh" "$dir/out/bloody-mcp-docs"
BLOODROOT="$dir/bloodroot-bin" "$dir/bloodroot/docs/build.sh" "$dir/out/bloodroot-docs"
tar -C "$dir/out" -c bloody-mcp-docs bloodroot-docs | xz -9e -T0 > "$out"
ls -l "$out"

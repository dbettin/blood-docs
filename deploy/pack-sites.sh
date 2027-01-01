#!/bin/sh
# usage: deploy/pack-sites.sh [OUT]   Builds the docs sites Vials Docs makes for the server's SITES,
# each from its own repository with its own build script, and packs them into OUT (default
# sites.tar.xz) for deploy/setup.sh: bloody-mcp-docs (mcp.blooddocs.dev) and vials-docs-docs
# (vials-docs.blooddocs.dev). VIALS_DOCS_REF and SDK_REF pick the commits (default main). Needs
# blood and Clang, like the rest of the site.
set -eu
out=$(cd "$(dirname "${1:-sites.tar.xz}")" && pwd)/$(basename "${1:-sites.tar.xz}")
dir=$(mktemp -d); trap 'rm -rf "$dir"' EXIT
git clone -q https://github.com/dbettin/blood-root "$dir/vials-docs"
git -C "$dir/vials-docs" checkout -q "${VIALS_DOCS_REF:-main}"
(cd "$dir/vials-docs" && blood pkg fetch >/dev/null && blood build vials_docs.cli.main -o "$dir/vials-docs-bin" >/dev/null)
git clone -q https://github.com/dbettin/bloody-mcp "$dir/bloody-mcp"
git -C "$dir/bloody-mcp" checkout -q "${SDK_REF:-main}"
(cd "$dir/bloody-mcp" && blood pkg fetch >/dev/null)
mkdir "$dir/out"
VIALS_DOCS="$dir/vials-docs-bin" "$dir/bloody-mcp/site/build.sh" "$dir/out/bloody-mcp-docs"
VIALS_DOCS="$dir/vials-docs-bin" "$dir/vials-docs/docs/build.sh" "$dir/out/vials-docs-docs"
tar -C "$dir/out" -c bloody-mcp-docs vials-docs-docs | xz -9e -T0 > "$out"
ls -l "$out"

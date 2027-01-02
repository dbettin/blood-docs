#!/bin/sh
# usage: deploy/smoke.sh DOCSMCP   Run from the site folder, after `blood run render.main`.
# Starts the server and checks a page, its source, the tour, a playground build, an MCP search, an
# MCP view_source and an MCP run, which needs wasmtime on the PATH or in $WASMTIME.
set -eu
port=${PORT:-4321}; u=http://localhost:$port; dir=$(mktemp -d)
export PLAY_DIR="$dir/play" BLOOD="${BLOOD:-$(command -v blood)}"
printf 'pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError } { std.sys.Stdio.write_out("hi\\n")? }\n' > "$dir/main.blood"

# The first WebAssembly build compiles the standard library, which takes longer than the
# playground allows. This one has no limit and fills the compiler's cache.
mkdir "$dir/warm"
printf 'Package {\n    name: "play"\n    entry: "play.main"\n    caps: [.Stdio]\n    ffi: Ffi { common: Link { ld_flags: ["--allow-undefined"] } }\n}\n' > "$dir/warm/package.blood"
{ echo 'namespace play'; cat "$dir/main.blood"; } > "$dir/warm/main.blood"
(cd "$dir/warm" && "$BLOOD" build play.main --target wasm32-wasip1 -o play.wasm)

# A docs site as Vials Docs writes one, with one item, for SITES.
mkdir "$dir/site"
printf '{"pages":["index"],"items":[["demo.greet","index.html#demo-greet","pub fn demo.greet() // Says hello."]]}' > "$dir/site/index.json"
printf -- '---\ntitle: demo\ndescription: A demo.\n---\n\n## demo.greet\n\nSays hello.\n' > "$dir/site/index.md"
printf '<!doctype html><title>demo site</title>\n' > "$dir/site/index.html"
# The live server serves dist through a symlink to the current build, so this one does too.
ln -s "$PWD/dist" "$dir/dist"
DOCS_HOSTS=localhost,sdk.localhost,oldsdk.localhost SITES=sdk.localhost=$dir/site,oldsdk.localhost=$dir/site,guide.localhost/docs=$dir/site TOUR_HOSTS=tour.localhost PLAY_HOSTS=play.localhost VIDEO_HOSTS=video.localhost MOVED_HOSTS=old.localhost=new.localhost,oldsdk.localhost=sdk.localhost "$1" site "$port" "$dir/dist" & server=$!
trap 'kill $server; rm -rf "$dir"' EXIT
for i in $(seq 50); do curl -sf -o /dev/null "$u/" && break; sleep 0.2; done

curl -sf "$u/conventions.html" | grep -q 'Project conventions'; echo "page ok"
test "$(curl -s -o "$dir/404.html" -w '%{http_code}' "$u/no/such/page")" = 404; grep -q '<h1>Page not found</h1>' "$dir/404.html"; echo "404 page ok"
curl -sf "$u/source/content/conventions.md.html" | grep -q 'class="src-view"'; curl -sf "$u/source/index.json" | grep -q '"apps/server/sdk.blood"'; echo "view source ok"
curl -sf "$u/tour/" | grep -q 'id="tour-data"'; curl -sf -H 'Host: tour.localhost' "$u/" | grep -q 'id="tour-data"'; echo "tour ok"
curl -sf -H 'Host: play.localhost' "$u/" | cmp -s - dist/playground.html; curl -sf -H 'Host: video.localhost' "$u/" | grep -q 'id="suite-video"'; curl -sf -H 'Host: sdk.localhost' "$u/" | grep -q 'demo site'; curl -sf -H 'Host: sdk.localhost' "$u/conventions.html" | grep -q 'Project conventions'; curl -s -o /dev/null -w '%{redirect_url}' -H 'Host: old.localhost' "$u/basics?x=1" | grep -qx 'https://new.localhost/basics?x=1'; curl -s -o /dev/null -w '%{redirect_url}' "$u/playground.html?x=1" | grep -qx 'https://play.localhost/?x=1'; curl -s -o /dev/null -w '%{redirect_url}' -H 'Host: play.localhost' "$u/tour/" | grep -qx 'https://tour.localhost/'; echo "home pages ok"
curl -sf --data-binary "@$dir/main.blood" "$u/api/build" | head -c 4 | od -An -c | grep -q 'a   s   m'; echo "playground ok"
curl -sf "$u/mcp" -H 'Content-Type: application/json' -H 'Accept: application/json, text/event-stream' \
  -H 'MCP-Protocol-Version: 2026-07-28' -H 'Mcp-Method: tools/call' -H 'Mcp-Name: search_docs' \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"search_docs","arguments":{"query":"linear types"},"_meta":{"io.modelcontextprotocol/protocolVersion":"2026-07-28","io.modelcontextprotocol/clientCapabilities":{},"io.modelcontextprotocol/clientInfo":{"name":"smoke","version":"1"}}}}' |
  grep -q 'linear-types'; echo "mcp ok"
curl -sf "$u/docs/mcp" -H 'Host: sdk.localhost' -H 'Content-Type: application/json' -H 'Accept: application/json, text/event-stream' \
  -H 'MCP-Protocol-Version: 2026-07-28' -H 'Mcp-Method: tools/call' -H 'Mcp-Name: search_api' \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"search_api","arguments":{"query":"greet"},"_meta":{"io.modelcontextprotocol/protocolVersion":"2026-07-28","io.modelcontextprotocol/clientCapabilities":{},"io.modelcontextprotocol/clientInfo":{"name":"smoke","version":"1"}}}}' |
  grep -q 'demo.greet'; test "$(curl -s -o /dev/null -w '%{http_code}' -X POST "$u/docs/mcp")" = 404; echo "site mcp ok"
# A site's old host name sends pages to the new one, and its MCP server still answers there.
curl -s -o /dev/null -w '%{redirect_url}' -H 'Host: oldsdk.localhost' "$u/index.html" | grep -qx 'https://sdk.localhost/index.html'
curl -sf "$u/docs/mcp" -H 'Host: oldsdk.localhost' -H 'Content-Type: application/json' -H 'Accept: application/json, text/event-stream' \
  -H 'MCP-Protocol-Version: 2026-07-28' -H 'Mcp-Method: tools/call' -H 'Mcp-Name: search_api' \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"search_api","arguments":{"query":"greet"},"_meta":{"io.modelcontextprotocol/protocolVersion":"2026-07-28","io.modelcontextprotocol/clientCapabilities":{},"io.modelcontextprotocol/clientInfo":{"name":"smoke","version":"1"}}}}' |
  grep -q 'demo.greet'
curl -s -o /dev/null -w '%{redirect_url}' "$u/hemopedia.html" | grep -q '/vials-docs.html$'
curl -s -o /dev/null -w '%{redirect_url}' "$u/bloodroot.md" | grep -q '/vials-docs.md$'; echo "moved site ok"
# A site under a path serves its pages there and nothing of its own elsewhere on that name.
curl -sf "$u/docs/" -H 'Host: guide.localhost' | grep -q 'demo site'
curl -s -o /dev/null -w '%{redirect_url}' "$u/docs" -H 'Host: guide.localhost' | grep -q '/docs/$'
test "$(curl -s -o /dev/null -w '%{http_code}' "$u/docs/nope.html" -H 'Host: guide.localhost')" = 404; echo "site under a path ok"
curl -sf "$u/mcp" -H 'Content-Type: application/json' -H 'Accept: application/json, text/event-stream' \
  -H 'MCP-Protocol-Version: 2026-07-28' -H 'Mcp-Method: tools/call' -H 'Mcp-Name: view_source' \
  -d '{"jsonrpc":"2.0","id":3,"method":"tools/call","params":{"name":"view_source","arguments":{"path":"apps/server/sdk.blood"},"_meta":{"io.modelcontextprotocol/protocolVersion":"2026-07-28","io.modelcontextprotocol/clientCapabilities":{},"io.modelcontextprotocol/clientInfo":{"name":"smoke","version":"1"}}}}' |
  grep -q 'layer DocsServer'; echo "mcp source ok"
curl -sf "$u/mcp" -H 'Content-Type: application/json' -H 'Accept: application/json, text/event-stream' \
  -H 'MCP-Protocol-Version: 2026-07-28' -H 'Mcp-Method: tools/call' -H 'Mcp-Name: run_lesson' \
  -d '{"jsonrpc":"2.0","id":2,"method":"tools/call","params":{"name":"run_lesson","arguments":{"lesson":"hello"},"_meta":{"io.modelcontextprotocol/protocolVersion":"2026-07-28","io.modelcontextprotocol/clientCapabilities":{},"io.modelcontextprotocol/clientInfo":{"name":"smoke","version":"1"}}}}' |
  grep -q '"matches_expected":true'; echo "mcp run ok"

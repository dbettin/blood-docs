#!/bin/bash
# usage: sudo bash setup.sh   Installs or updates the docs site on a Linux machine with systemd,
# from /tmp/deploy.tar.xz, which deploy/pack.sh makes. `upgrade` installs the compiler and
# builds the pages, now and every hour after. Set DOCS_HOSTS below to the site's host name. To serve
# the tour as the home page of its own name, point that name here and add TOUR_HOSTS=tour.example.com.
set -eu
H=/var/lib/blood-docs; R=/opt/blood-docs; S=$H/state
id blooddocs >/dev/null 2>&1 || useradd --system --home-dir $H --create-home --shell /usr/sbin/nologin blooddocs
rm -rf $R.new; mkdir -p $R.new; tar -C $R.new --no-same-owner -xJf /tmp/deploy.tar.xz; chmod -R a+rX $R.new
# wasmtime runs the programs MCP clients send to run_code, with no files or network. It's pinned and
# checked here, before anything changes, so a failed download leaves the live site as it was.
WT=v48.0.12; WT_SHA256=192000198d9ea5b543d4a4d8623fe222ac6648ee75537cb040a0677334d128d3
curl -fsSL "https://github.com/bytecodealliance/wasmtime/releases/download/$WT/wasmtime-$WT-x86_64-linux.tar.xz" -o /tmp/wasmtime.tar.xz
echo "$WT_SHA256  /tmp/wasmtime.tar.xz" | sha256sum -c --quiet -
tar -C /tmp -xJf /tmp/wasmtime.tar.xz; install -m 755 "/tmp/wasmtime-$WT-x86_64-linux/wasmtime" $R.new/bin/wasmtime; rm -rf /tmp/wasmtime.tar.xz "/tmp/wasmtime-$WT-x86_64-linux"
# The old server keeps running until the end, so nothing may restart it on the way.
systemctl stop blood-docs-restart.path blood-docs-release.timer blood-docs-release.service 2>/dev/null || true
# The package scan runs as its own user and uses the compiler under here, so others may pass through
# this folder, but not list it.
chmod 711 $H
# New sources get a fresh try at a release whose examples failed, and a fresh build.
rm -rf $H/site; cp -r $R.new/site $H/site; mkdir -p $S; rm -f $S/held $S/published; chown -R blooddocs: $H/site $S
cat > /etc/systemd/system/blood-docs-release.service <<'U'
[Unit]
Description=Update the Blood docs when Blood has a new release
After=network-online.target
Wants=network-online.target

[Service]
Type=oneshot
User=blooddocs
WorkingDirectory=/var/lib/blood-docs
Environment=HOME=/var/lib/blood-docs
# The community packages the playground offers, from Vials on this machine.
Environment=PLAY_PACKAGES=http://localhost:8100/api/play.json
ExecStart=/opt/blood-docs/bin/upgrade site state
TimeoutStartSec=90min
Nice=10
MemoryMax=3G
NoNewPrivileges=true
ProtectSystem=strict
ReadWritePaths=/var/lib/blood-docs
ProtectHome=true
PrivateTmp=true
CapabilityBoundingSet=
U
cat > /etc/systemd/system/blood-docs-release.timer <<'U'
[Unit]
Description=Check for a new Blood release every hour

[Timer]
OnCalendar=hourly
RandomizedDelaySec=5min
Persistent=true

[Install]
WantedBy=timers.target
U
cat > /etc/systemd/system/blood-docs.service <<'U'
[Unit]
Description=Unofficial Blood docs: site, playground and MCP server
After=network-online.target
Wants=network-online.target

[Service]
User=blooddocs
WorkingDirectory=/var/lib/blood-docs/state
Environment=DOCS_HOSTS=blooddocs.dev,www.blooddocs.dev,mcp.blooddocs.dev,tour.blooddocs.dev,lab.blooddocs.dev,video.blooddocs.dev,play.blooddocs.dev,bloodroot.blooddocs.dev,hemopedia.blooddocs.dev,blood-docs.exe.xyz TOUR_HOSTS=tour.blooddocs.dev PLAY_HOSTS=lab.blooddocs.dev VIDEO_HOSTS=video.blooddocs.dev MOVED_HOSTS=play.blooddocs.dev=lab.blooddocs.dev,bloodroot.blooddocs.dev=vials.blooddocs.dev/docs,hemopedia.blooddocs.dev=vials.blooddocs.dev/docs SITES=mcp.blooddocs.dev=/opt/bloody-mcp-docs,vials.blooddocs.dev/docs=/opt/vials-docs-docs,bloodroot.blooddocs.dev=/opt/vials-docs-docs,hemopedia.blooddocs.dev=/opt/vials-docs-docs PACKAGES_PORT=8100 VIALS_HOSTS=vials.blooddocs.dev HOME=/var/lib/blood-docs PLAY_DIR=/var/lib/blood-docs/play BLOOD=/var/lib/blood-docs/state/toolchain/blood BLOOD_OFFLINE=1 WASMTIME=/opt/blood-docs/bin/wasmtime PLAY_PACKAGES=/var/lib/blood-docs/state/play-packages.json
ExecStart=/opt/blood-docs/bin/server site 8000 dist
Restart=always
RestartSec=2
MemoryMax=3G
TasksMax=256
NoNewPrivileges=true
ProtectSystem=strict
ReadWritePaths=/var/lib/blood-docs
ProtectHome=true
PrivateTmp=true
PrivateDevices=true
ProtectKernelTunables=true
ProtectControlGroups=true
CapabilityBoundingSet=
RestrictSUIDSGID=true

[Install]
WantedBy=multi-user.target
U
# The server reads the pages when it starts, so a new build restarts it.
cat > /etc/systemd/system/blood-docs-restart.service <<'U'
[Service]
Type=oneshot
ExecStart=/usr/bin/systemctl try-restart blood-docs.service
# A new build is a new folder, so it needs the disk report again.
ExecStartPost=-/usr/bin/systemctl start --no-block blood-docs-disk.service
ExecStartPost=-/usr/bin/systemctl start --no-block blood-docs-email.service
U
# The Watchdog on GitHub reads /disk.json to warn before the disk fills up. `free` is the free
# space now. `scan_needs` is what the next package scan still has to write: it builds new src,
# dist and site folders beside the live ones, less what an unfinished scan has written already.
cat > /usr/local/sbin/blood-docs-disk <<'U'
#!/bin/sh
set -eu
p=/var/lib/blood-packages
# Space on disk, not file lengths: src holds over 200,000 small files. du counts a file with two
# names once, at the first, so with the clone cache first, src counts only what it doesn't share.
size() {
  set -- $(for d in "$@"; do [ -e "$d" ] && echo "$d"; done)
  [ $# -gt 0 ] || { echo 0; return; }
  du -sB1 $p/cache "$@" | tail -n +2 | awk '{ s += $1 } END { print s + 0 }'
}
live=$(size $p/src $p/dist $p/site); next=$(size $p/src.next $p/dist.next $p/site.next)
needs=$((live > next ? live - next : 0))
free=$(df -B1 --output=avail /var/lib/blood-docs | tail -n 1 | tr -d ' ')
out=$(readlink -f /var/lib/blood-docs/state/dist)
json=$(printf '{"checked":"%s","free":%s,"scan_needs":%s}' "$(date -u +%Y-%m-%dT%H:%M:%SZ)" "$free" "$needs")
# The folder belongs to blooddocs, so write as blooddocs: root would follow a link planted there.
runuser -u blooddocs -- sh -c 'printf "%s\n" "$1" > "$2/disk.json.tmp" && mv -f "$2/disk.json.tmp" "$2/disk.json"' sh "$json" "$out"
U
chmod 755 /usr/local/sbin/blood-docs-disk
cat > /etc/systemd/system/blood-docs-disk.service <<'U'
[Unit]
Description=Report free disk space for the Watchdog
[Service]
Type=oneshot
ExecStart=/usr/local/sbin/blood-docs-disk
Nice=10
U
cat > /etc/systemd/system/blood-docs-disk.timer <<'U'
[Unit]
Description=Report free disk space every 15 minutes
[Timer]
OnBootSec=2min
OnUnitActiveSec=15min

[Install]
WantedBy=timers.target
U
# When the live docs move to a new Blood version, email what's new in it: the summary from the
# releases page, links to the release on the changelog, its upgrade steps and its GitHub release,
# then the release notes. The changelog shows the upgrade sheet, which is too long for an email.
# The first run only records the version, so a new machine sends nothing. The exe.dev mail gateway
# sends plain text only, and only to the VM's owner and team. FORCE=1 resends the current one.
cat > /usr/local/sbin/blood-docs-email <<'U'
#!/bin/bash
set -euo pipefail
to=daveb@flurrydev.ai; site=https://blooddocs.dev; last=/var/lib/blood-docs-email/version
dist=/var/lib/blood-docs/state/dist
v=$(tr -d '[:space:]' < $dist/version.txt)
[[ $v =~ ^[0-9]+\.[0-9]+\.[0-9]+$ ]] || { echo "no version in the live build: $v" >&2; exit 1; }
if [ ! -s $last ] && [ -z "${FORCE:-}" ]; then echo "$v" > $last; exit 0; fi
[ "$(cat $last 2>/dev/null)" != "$v" ] || [ -n "${FORCE:-}" ] || exit 0
rel=https://github.com/anomalyco/blood/releases
# The notes repeat the version in their first line, and GitHub's [!WARNING] marks show as text.
notes=$(curl -fsS --retry 3 --max-time 60 "https://api.github.com/repos/anomalyco/blood/releases/tags/v$v" | jq -r .body |
  sed -e '1{/^# /d}' -e 's/^> \[!\([A-Z]*\)\]$/> \1/' | sed '/./,$!d')
# whats-new.json holds the release's entry under "Major features by release", as HTML.
title=""; summary=""
if [ "$(jq -r .version $dist/whats-new.json 2>/dev/null)" = "$v" ]; then
  title=$(jq -r .title $dist/whats-new.json)
  summary=$(jq -r .summary $dist/whats-new.json | sed -e 's#<li>#• #g' -e 's#<[^>]*>##g' \
    -e "s/&#39;/'/g; s/&quot;/\"/g; s/&lt;/</g; s/&gt;/>/g; s/&amp;/\&/g" | sed '/^$/d')
fi
id=${v//./-}
links="The release on the changelog, with its upgrade sheet:
$site/changes#v$id"
# The upgrade steps on the releases page are written by hand and can come after the release.
if grep -q "id=\"to-$id\"" $dist/releases.html 2>/dev/null; then links="$links

How to upgrade:
$site/releases#to-$id"; fi
links="$links

The release on GitHub:
$rel/tag/v$v"
# Blood's own docs: docs/ holds the guides and site/ is blood-lang.org. The release job keeps a
# clone with every tag; it belongs to blooddocs, so read it as blooddocs.
prev=$(cat $last 2>/dev/null || true); theirs="No earlier release to compare with."
if [ -n "$prev" ] && [ "$prev" != "$v" ]; then
  g() { runuser -u blooddocs -- git -c gc.auto=0 -C /var/lib/blood-docs/state/blood.git "$@"; }
  theirs=$(g diff --stat=100 "v$prev" "v$v" -- docs site ':!site/*.css' && echo && g log --no-merges --format='- %s' "v$prev..v$v" -- docs site ':!site/*.css')
  [ -n "$theirs" ] || theirs="Nothing changed in Blood's docs or on blood-lang.org between $prev and $v."
fi
# The email gateway refuses a body over 64 KB. When the email would be longer, cut the notes at
# a line and link to the rest.
size() { local LC_ALL=C; printf '%s' "${#1}"; }
room=$(( 60000 - $(size "$summary") - $(size "$links") - $(size "$theirs") - 1000 ))
if [ $(size "$notes") -gt $room ]; then
  if [ $room -lt 2000 ]; then notes="Too long for this email. Read them at $rel/tag/v$v"
  else notes="$(printf '%s' "$notes" | head -c $room | sed '$d')

[Cut to fit this email. Read the rest at $rel/tag/v$v]"; fi
fi
section() { printf '%s\n%s' "$1" "$(printf '%s' "$1" | sed 's/./─/g')"; }
body="Blood $v is out, and the docs cover it.${title:+

$title}${summary:+

$summary}

$links


$(section "Release notes")

$notes


$(section "Changes to Blood's own docs and blood-lang.org")

$theirs"
r=$(jq -n --arg to "$to" --arg s "Blood $v${title:+: $title}" --arg b "$body" '{to: $to, subject: $s, body: $b}' |
  curl -sS --retry 3 --max-time 60 -H 'Content-Type: application/json' --data-binary @- http://169.254.169.254/gateway/email/send)
[ "$(jq -r '.success // false' <<<"$r")" = true ] || { echo "email not sent: $r" >&2; exit 1; }
echo "$v" > $last; echo "emailed $to about Blood $v"
U
chmod 755 /usr/local/sbin/blood-docs-email
cat > /etc/systemd/system/blood-docs-email.service <<'U'
[Unit]
Description=Email the release notes when the docs move to a new Blood version
After=network-online.target
Wants=network-online.target
[Service]
Type=oneshot
StateDirectory=blood-docs-email
ExecStart=/usr/local/sbin/blood-docs-email
U
# Hourly, so a failed send tries again.
cat > /etc/systemd/system/blood-docs-email.timer <<'U'
[Unit]
Description=Check hourly whether the docs moved to a new Blood version
[Timer]
OnBootSec=5min
OnCalendar=hourly
RandomizedDelaySec=5min
Persistent=true

[Install]
WantedBy=timers.target
U
cat > /etc/systemd/system/blood-docs-restart.path <<'U'
[Path]
PathChanged=/var/lib/blood-docs/state/published

[Install]
WantedBy=multi-user.target
U
# The old server and pages keep serving until the new pages are built.
mkdir -p $R; rm -rf $R/bin; mv $R.new/bin $R/bin; rm -rf $R.new
systemctl daemon-reload
systemctl start blood-docs-release.service || { journalctl -u blood-docs-release -n 20 --no-pager; exit 1; }
journalctl -u blood-docs-release -n 3 --no-pager
# The Vials Docs sites in SITES, from /tmp/sites.tar.xz, which deploy/pack-sites.sh makes. Each
# folder is swapped in whole; without the file they stay as they are.
if [ -f /tmp/sites.tar.xz ]; then
  rm -rf /tmp/sites.new; mkdir /tmp/sites.new; tar -C /tmp/sites.new --no-same-owner -xJf /tmp/sites.tar.xz; chmod -R a+rX /tmp/sites.new
  for d in /tmp/sites.new/*; do n=/opt/$(basename "$d"); rm -rf "$n.old"; if [ -d "$n" ]; then mv "$n" "$n.old"; fi; mv "$d" "$n"; rm -rf "$n.old"; done
  rm -rf /tmp/sites.new
fi
systemctl reset-failed blood-docs 2>/dev/null || true
systemctl enable -q blood-docs; systemctl restart blood-docs
systemctl enable -q --now blood-docs-release.timer blood-docs-restart.path blood-docs-disk.timer blood-docs-email.timer
systemctl start blood-docs-disk.service; systemctl start --no-block blood-docs-email.service
rm -rf $R/dist $R/docsmcp $R/gzlist $R.old
sleep 2; systemctl is-active blood-docs; systemctl list-timers blood-docs-release.timer --no-pager | head -2

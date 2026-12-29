#!/bin/bash
# usage: sudo bash setup.sh   Installs or updates the docs site on a Linux machine with systemd,
# from /tmp/deploy.tar.xz, which deploy/pack.sh makes. `docsrelease` installs the compiler and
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
# The community packages the playground offers, from the package site on this machine.
Environment=PLAY_PACKAGES=http://localhost:8100/packages/api/play.json
ExecStart=/opt/blood-docs/bin/docsrelease site state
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
Environment=DOCS_HOSTS=blood-docs.exe.xyz PACKAGES_PORT=8100 HOME=/var/lib/blood-docs PLAY_DIR=/var/lib/blood-docs/play BLOOD=/var/lib/blood-docs/state/toolchain/blood BLOOD_OFFLINE=1 WASMTIME=/opt/blood-docs/bin/wasmtime PLAY_PACKAGES=/var/lib/blood-docs/state/play-packages.json
ExecStart=/opt/blood-docs/bin/docsmcp site 8000 dist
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
systemctl reset-failed blood-docs 2>/dev/null || true
systemctl enable -q blood-docs; systemctl restart blood-docs
systemctl enable -q --now blood-docs-release.timer blood-docs-restart.path
rm -rf $R/dist $R/docsmcp $R/gzlist $R.old
sleep 2; systemctl is-active blood-docs; systemctl list-timers blood-docs-release.timer --no-pager | head -2

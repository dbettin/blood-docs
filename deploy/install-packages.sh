#!/bin/bash
# usage: sudo bash deploy/install-packages.sh   On the server, after copying the OUT of
# deploy/pack-packages.sh to /tmp/pk-up.tar. Installs Vials. Ratings, the package list
# the server's own scan made and the API pages it wrote stay; std is copied from the Blood
# checkout. The previous version is kept in /opt/blood-packages.prev, and comes back by itself
# if the new server doesn't answer. Once it answers, the old pages go, since they take 1.5 GB of a
# small disk and the next scan replaces them anyway; the old programs and units stay. It refuses
# to run while the refresh timer or a scan runs.
set -eu
! systemctl is-active -q blood-packages-refresh.timer; case "$(systemctl is-active blood-packages-refresh || true)" in activating|active) echo SCAN-RUNNING; exit 1;; esac
L=/var/lib/blood-packages; O=/opt/blood-packages; P=/opt/blood-packages.prev; U=/etc/systemd/system
T=$(mktemp -d); trap 'rm -rf "$T"' EXIT; tar -C "$T" -xf /tmp/pk-up.tar
rm -rf $P; mkdir -p $P/units; cp -a $O $P/bin; cp -a $U/blood-packages*.* $P/units/
[ ! -f $L/ratings.json ] || cp -a $L/ratings.json $P/
for f in dist site; do
  rm -rf $L/$f.next; mkdir $L/$f.next; tar -C $L/$f.next --zstd -xf "$T/$f.tar.zst"; chown -R bloodpkgs:bloodpkgs $L/$f.next
done
# Keep the package list the server's own scan made, which is newer than the repository's, and build the
# pages from it here. blood.json, api-docs.txt and gen/ come from the upload.
mkdir "$T/new"; cp -a $L/site.next/data/community.json $L/site.next/data/readme "$T/new/"
for f in community.json repos.txt readme; do rm -rf $L/site.next/data/$f; cp -a $L/site/data/$f $L/site.next/data/$f; done
# API pages: the hourly scan writes them from the commit it read, so they beat the repository's copy,
# which goes stale. A repository the server has none for keeps the uploaded pages.
for d in $L/site/gen/api/*/*/; do
  [ -d "$d" ] || continue; r=${d#$L/site/gen/api/}; r=${r%/}
  rm -rf "$L/site.next/gen/api/$r"; mkdir -p "$L/site.next/gen/api/${r%/*}"; cp -a "${d%/}" "$L/site.next/gen/api/$r"
  echo "api pages kept from the server: $r"
done
install -m755 "$T/catalog" /tmp/catalog
rm -rf $L/dist.next; (cd $L && runuser -u bloodpkgs -- env HOME=$L /tmp/catalog $L/site.next $L/dist.next)
rm -f /tmp/catalog; echo "pages: $(find $L/dist.next -name '*.html' | wc -l)"
[ "$(find $L/dist.next -name '*.html' | wc -l)" -gt 8900 ]
# The hourly job would copy std for View source, but it skips every run until it has a GitHub token.
copy_std() {
rm -rf "$2/std.next"; mkdir "$2/std.next"
(cd "$1/std" && find . \( -type d \( -name '.?*' -o -name node_modules -o -name vendor -o -name target -o -name dist \) -prune \) -o -type f \( -iname '*.blood' -o -iname '*.md' \) -size -1000001c -print0 | tar --null -T - -cf -) | tar -C "$2/std.next" --no-same-owner -xf -
rm -rf "$2/std"; mv "$2/std.next" "$2/std"; echo "std files: $(find "$2/std" -type f | wc -l)"
}
# The source browser and std are copied from this checkout, so it has to be at the Blood commit
# the site lists. Nothing else moves it, and a stale one lists files the release doesn't have.
rev=$(grep -m1 '"rev"' $L/site.next/data/blood.json | cut -d'"' -f4)
B="runuser -u bloodpkgs -- git -C $L/blood-src"
if $B fetch -q --depth 1 origin "$rev" && $B checkout -q --detach "$rev"; then echo "blood-src: ${rev:0:12}"
else echo "blood-src: couldn't check out ${rev:0:12}; the source browser keeps $($B rev-parse --short HEAD)"; fi
copy_std $L/blood-src $L/src; chown -R bloodpkgs:bloodpkgs $L/src/std
back() {
  trap - ERR; systemctl stop blood-packages || true
  for f in dist site; do [ ! -d $P/$f ] || { rm -rf $L/$f; mv $P/$f $L/$f; }; done
  cp -a $P/bin/. $O/; cp -a $P/units/. $U/; systemctl daemon-reload; systemctl start blood-packages
  echo DEPLOY-ROLLED-BACK; exit 1
}
trap back ERR
systemctl stop blood-packages
install -m755 "$T/vials" "$T/refresh" $O/
install -m644 "$T"/blood-packages*.* $U/
for f in dist site; do mv $L/$f $P/$f; mv $L/$f.next $L/$f; done
systemctl daemon-reload; systemctl start blood-packages
ok=; for i in $(seq 40); do curl -sf -o /dev/null http://localhost:8100/p/csv.html && { ok=1; break; }; sleep 0.25; done
[ -n "$ok" ]
trap - ERR; rm -rf $P/dist $P/site
# The programs' names before they were vials and refresh.
rm -f $O/pkgsserve $O/pkgsjob
echo "ratings: $(stat -c %s $L/ratings.json 2>/dev/null || echo none)"
echo DEPLOY-DONE

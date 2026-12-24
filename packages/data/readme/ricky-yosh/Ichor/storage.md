# Session storage

`ichorstore` keeps one complete session snapshot in a local SQLite 3 file.
Blood 0.0.19 supplies `bsqlite` through the workspace lock. Use an existing
directory owned by the effective user with no group or other write access.
Use a physical path without symlinks, including on macOS. Only private
regular files (0600, one hard link, same owner) qualify. Keep the directory
and its ancestors stable. The server holds the exclusive session lock for
the entire read, edit and publish sequence. Never share a live file with an
external writer.

Both calls need `std.sys.Fs`, `std.sys.Random` and `std.os.Libc`. An entry
can provide `std.sys.Host, std.os.Libc` and declare `ffi: Ffi {}` with
`Dep { name: "ichorstore", caps: [.Clock, .Fs, .Random, .Stdio] }`.

- `read(path)` returns `.None` only for a missing file. An empty string is
  a valid snapshot. A zero-byte file is invalid.
- `publish(path, previous, value)` compares the exact previous text inside
  a private SQL transaction. Put the revision, event and retry outcome in
  the same value. On `.Stale`, reload before planning another change.
- `.Unsafe`, `.Invalid` and `.Io` reject the operation before publication.
  On `.Uncertain`, stop serving, reopen under the lock and resolve the
  saved outcome before attempting another mutation.

The adapter reads and verifies the complete database, up to 128 MiB.
It checks the schema, single row and snapshot checksum. The checksum detects
damage. It cannot authenticate a malicious writer with the same OS account.
Each connection uses a fresh random SipKey for internal query hash tables.

A private 0700 sibling directory holds the 0600 working copy, SQL journal
and scratch files. A transaction error closes the staged writer and rolls
back its uncommitted work. After commit the adapter reopens and verifies the
image, syncs it, rechecks the original, renames the working copy over the
target and syncs the parent. A process crash can leave a private
`.<filename>.blood-tmp-*` directory. Recovery reads only the published
path. Never promote an orphan to the active session.

## Verification

With the package in the pinned workspace and its dependency cached, run

```sh
blood test --engine native storage/src/database_tests.blood
blood check storage
blood lint storage
BLOOD_NO_VERDICT_CACHE=1 blood test integration/storage_tests.blood --engine native --timeout 600
```

The POSIX restart check builds a temporary native client of the shipping
package. It uses the offline package cache, a real file-size limit, SIGKILL
and an [independent native reader](tests/observer.blood.in) using the
system SQLite library in read-only mode. It checks failed writes, a crash
after the private SQL commit, and a lost reply after publication. This
samples SES-ATOMIC-019 and SES-RETRY-006 at the storage boundary. The
server still owns locking, request identity, retry policy and recovery of
authorized outcomes. These tests do not simulate power loss.

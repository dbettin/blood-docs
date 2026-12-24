# Blood Raft

[Raft](https://raft.github.io/raft.pdf) in Blood 0.0.20. Your application
provides the clock, transport, and state machine.

## Try it

```sh
blood run counter.main
blood test
# Check batched reads, partitions and changes to the voter set.
blood test -k 'read index:'
# Apply entries through each returned index before serving the read.
blood show raft.Node.read_index raft.ReadState raft.Batch
```

The [counter package](examples/counter/package.blood) imports Raft and grants
it filesystem access. Its [demo](examples/counter/src/main.blood) starts with three
nodes, retries an increment after failover, then joins a fourth node
from a snapshot and commits a write with the new voter.

Try the [networked key-value store](examples/raftkv/README.md) to run three
processes over TCP or UDP and test leader failover.

Run `blood test -k verify` for the bounded model checks.

## Elections

Leaders check for replies from a majority every ten ticks. Only replies
to replication requests sent during that interval count toward the check.
During joint consensus they need a majority in each voter set.

After the first term, candidates collect pre-votes before starting a new
term. Each attempt has a distinct round, even when the prospective term
stays the same. Use a fresh seed for `Node.restore` or `Node.open` if
messages can survive a restart. Reusing the seed can repeat a campaign ID.

## Add a server at runtime

Keep the original `Cluster` unchanged. `node.servers()` returns the latest
transport roster and `node.membership()` describes the voting groups. Both
reflect tentative log entries, which can roll back. For durable changes,
wait for the returned position's **term and index** in the applied batch.

For a cluster with voters 1, 2, 3, provision a fresh ID and address for
server 4. Run each step separately while the host continues ticking nodes,
delivering RPCs and draining batches.

1. On the leader, call `let registration = leader.add_learner(4)?`.
   The existing voters commit the registration. Server 4 can still be
   offline. Wait for the registration to apply.
2. Call `let ticket = leader.bootstrap(4)?` and send the JSON-serializable
   `raft.Bootstrap` to the new server over a trusted channel. A replacement
   leader can also issue the ticket after it commits the registration.
3. On server 4, call `let node = raft.Node.join(4, ticket, seed)?` once.
   Persist its initial state with `flush` or `ready` before exchanging
   messages. Restore any delivered snapshot before applying the log
   suffix. On restart use `Node.open` or `Node.restore`. Never bootstrap
   a second process or an empty replacement under a previously used ID.
4. To promote it, call `let joint = leader.reconfigure([1, 2, 3, 4])?`.
   Retry `CatchingUp` after the learner acknowledges more entries. Wait
   for the automatically appended stable configuration to apply. The
   joint phase requires majorities of both groups. A learner can also
   remain non-voting indefinitely.

To remove a voter, first call `reconfigure` without its ID. Once the
stable configuration commits, it is a learner. Call `remove_learner(id)`
on the current leader and wait for that entry to apply before retiring
the process and its route. Retired IDs remain reserved across compaction.
Overlapping membership changes return `Busy`.

### Transport and upgrades

The host manages ID-to-address lookup and authenticates cluster and
sender identities. A lagging voter may receive requests from a newly
promoted server before it learns the registration. Allow authenticated
traffic from that server even if the local roster is stale. The
`Message.admission` index helps reconcile this case and is not a
credential. Unknown replies never count toward a quorum.

Upgrade all peers before changing the roster. Preserve `Message.round`,
`Message.read_round`, `Message.admission` and all membership fields in
custom transports and stores. Existing static-cluster JSON states load with empty histories.
The networked `raftkv` example still uses three fixed loopback addresses.
Run `blood run counter.main` for a complete dynamic join.

## Use as a dependency

Include both packages in the shared `workspace.blood`.

```blood
Workspace {
    members: ["consumer", "blood-raft"]
    toolchain: "0.0.20"
}
```

Add this entry to `deps` in `consumer/package.blood`.

```blood
Dep { name: "raft", source: .Path { path: "../blood-raft" }, caps: [.Fs] }
```

Run `blood pkg lock` at the shared root. Only tests depend on `verify`.

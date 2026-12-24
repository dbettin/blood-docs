# blood-objstore

Object storage with compare-and-swap for [Blood](https://github.com/anomalyco/blood), ported from the Go library [axiomhq/objstore](https://github.com/axiomhq/objstore) by Axiom.

You write your program once and choose where its objects live: memory, a directory, S3, Google Cloud Storage, Azure or R2.

## Try it

This uses a directory, so you need no cloud account.

1. Make a project: `blood new app && cd app`
2. Replace `package.blood` with this:

   ```blood
   Package {
       name: "app"
       deps: [
           Dep { name: "objstore", source: .Git { url: "https://github.com/seiflotfy/blood-objstore.git", tag: "v0.1.0", path: "objstore" }, caps: [.Clock, .Fs, .Random] },
       ]
   }
   ```

3. Replace `main.blood` with this:

   ```blood
   namespace app

   pub fn main() fails { std.sys.IoError, objstore.Error } {
       provide { std.sys.Host } {
           provide { objstore.Backend.File("bucket") } {
               objstore.ensure_bucket()?
               objstore.put("greeting", std.bytes.of_str("hello"))?
               let now = objstore.get_with_etag("greeting")?
               let won = objstore.put_if_match("greeting", std.bytes.of_str("hello again"), now.etag)?
               let late = objstore.put_if_match("greeting", std.bytes.of_str("too late"), now.etag)?
               std.sys.Stdio.write_out("first: $won, second: $late\n")?
           }
       }
   }
   ```

4. Run it: `blood pkg lock && blood run app.main`

You should see:

```text
first: true, second: false
```

The second write lost because the object had changed since `now` was read.

## Pick a store

| Store | Layer | Package |
|---|---|---|
| Memory, for tests | `objstore.Backend.Memory` | [objstore](objstore) |
| A directory | `objstore.Backend.File("dir")` | [objstore](objstore) |
| S3, MinIO, Ceph | `s3.Bucket(config)` | [s3](s3/README.md) |
| Google Cloud Storage | `gcs.Bucket(config)` | [gcs](gcs/README.md) |
| Azure Blob Storage | `azure.Container(config)` | [azure](azure/README.md) |
| R2, inside a Cloudflare Worker | `r2.Bucket` | [r2](r2/README.md) |

Each folder in this repo is its own package, and the cloud stores depend on `objstore`. Your app gets only the ones you add. Each store's README has a manifest to copy.

## Common calls

| To | Call |
|---|---|
| Write | `objstore.put(key, data)?` |
| Write only if the key is new | `objstore.put_if_absent(key, data)?` |
| Write only if nobody else did | `objstore.put_if_match(key, data, etag)?` |
| Read | `objstore.get(key)?` |
| Read, with the ETag for `put_if_match` | `objstore.get_with_etag(key)?` |
| List every key under a prefix | `objstore.list(prefix)?` |

The two conditional writes return `false` when somebody else won. That is an answer, so it isn't an error. For the full list, run `blood map --docs 'objstore.*'`.

## When something fails

Compare `e.kind` with a variant such as `.NotFound`. `"$e"` is the message, which names the operation and the key: `store: get a/b: store: object not found`.

After a failed conditional write, read the object before you try again. The write may have reached the store even though the answer didn't reach you.

## Write your own store

1. Write a layer for the `objstore.Backend` service.
2. Run `objstore.conformance.all()?` against it in a test, on an empty bucket.

## Coming from Go

Names are Go's in snake case, so `PutIfMatch` is `put_if_match`. Error messages are Go's, word for word. Go and Blood programs can use the same bucket at the same time, directories included.

Not ported: the lease, WAL and ranged-read packages, streaming, signed URLs, store time, pacing and per-object KMS key functions.

To limit how many writes run at once, wrap a store in `objstore.Backend.Gated(16)`. Go does this by default, and Blood doesn't.

## Credit and license

The design, the conformance checks and the error messages come from axiomhq/objstore, at commit `375518b`. Axiom has no part in this port, so report problems with it here.

It is MIT licensed. The license is in [LICENSE-go-objstore](LICENSE-go-objstore).

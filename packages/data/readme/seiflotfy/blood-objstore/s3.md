# s3

S3 for [blood-objstore](../README.md), ported from the Go library [axiomhq/objstore](https://github.com/axiomhq/objstore) by Axiom. It also works with MinIO, and with R2 from outside a Worker.

**Blood's TLS and crypto code has not been audited.** Don't send secrets through it in production yet.

## Try it

You need a bucket and an access key.

1. Make a project: `blood new app && cd app`
2. Replace `package.blood` with this:

   ```blood
   Package {
       name: "app"
       deps: [
           Dep { name: "s3", source: .Git { url: "https://github.com/seiflotfy/blood-objstore.git", tag: "v0.1.0", path: "s3" }, caps: [.Clock, .Env, .Fs, .Net, .Process, .Random, .Scheduler] },
           Dep { name: "objstore", source: .Git { url: "https://github.com/seiflotfy/blood-objstore.git", tag: "v0.1.0", path: "objstore" }, caps: [.Clock, .Fs, .Random] },
           Dep { name: "http", source: .Blood, caps: [.Clock, .Fs, .Net, .Process, .Random, .Scheduler] },
       ]
       grants: [
           Grant { via: ["http", "schedule"], caps: [.Clock] },
           Grant { via: ["http", "tls"], caps: [.Fs] },
           Grant { via: ["http", "tls.io"], caps: [.Fs, .Net] },
       ]
   }
   ```

3. Replace `main.blood` with this, with your bucket's name:

   ```blood
   namespace app

   pub fn main() fails { std.sys.IoError, objstore.Error } {
       provide { std.sys.Host, std.tasks.PoolTasks, http.DnsLookup } {
           let config = s3.Config.from_env("my-bucket")?
           provide { http.Client.Reactor(http.ClientReactorConfig.default().with_read_chunk_bytes(262_144)) } {
               provide { s3.Bucket(config.clone()) } {
                   objstore.put("greeting", std.bytes.of_str("hello"))?
                   let now = objstore.get_with_etag("greeting")?
                   let won = objstore.put_if_match("greeting", std.bytes.of_str("hello again"), now.etag)?
                   let late = objstore.put_if_match("greeting", std.bytes.of_str("too late"), now.etag)?
                   std.sys.Stdio.write_out("first: $won, second: $late\n")?
               }
           }
       }
   }
   ```

4. Set `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY` and `AWS_REGION`.
5. Run it: `blood pkg lock && blood run app.main`

You should see:

```text
first: true, second: false
```

The second write lost because the object had changed since `now` was read. For the other calls, see the [common calls](../README.md#common-calls).

## Use another service

Set `AWS_ENDPOINT_URL_S3`, or `endpoint` in `s3.Config`.

| Service | Endpoint | Also set |
|---|---|---|
| Cloudflare R2 | `https://ACCOUNT.r2.cloudflarestorage.com` | `AWS_REGION=auto` |
| MinIO on your machine | `http://127.0.0.1:9000` | the client options below |

Blood's HTTP client refuses plain `http://` and private addresses. For an emulator, allow both on the client: `.with_allow_http(true).with_allow_private_ips(true)`.

## Keep the read size

`with_read_chunk_bytes(262_144)` makes downloads of 1 MB and more 1.6 to 2.1 times as fast.

| Read from a local server | Blood's default | With 256 KB reads | Go |
|---|---|---|---|
| 1 MB | 285 µs | 178 µs | 210 µs |
| 8 MB | 2.05 ms | 0.96 ms | 0.96 ms |

Measured on an Apple M4 with Blood 0.0.19.

## What to know

- A conditional write is sent once. If it fails, read the object to see who won.
- Credentials come from the environment or from your own code. AWS config files and instance roles don't work yet.
- MinIO creates a missing key on `put_if_match`, which S3 doesn't.

## Coming from Go

Requests and error messages match Go's. One result differs: `put_if_match` with an empty ETag returns `false`. In Go, MinIO overwrites the object.

## Run the tests

In this folder, `blood test` needs no network. To also run the conformance checks on MinIO, start it and set its address:

```sh
OBJSTORE_TEST_S3=http://127.0.0.1:9000 blood test --timeout 60
```

## Credit and license

The design, the error messages and most of the tests come from axiomhq/objstore, at commit `375518b`. Axiom has no part in this port, so report problems with it here.

It is MIT licensed. The license is in [LICENSE-go-objstore](LICENSE-go-objstore).

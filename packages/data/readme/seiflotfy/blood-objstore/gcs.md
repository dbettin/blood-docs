# gcs

Google Cloud Storage for [blood-objstore](../README.md), ported from the Go library [axiomhq/objstore](https://github.com/axiomhq/objstore) by Axiom.

**Blood's TLS and crypto code has not been audited.** Don't send secrets through it in production yet.

## Try it

You need a bucket and the `gcloud` command.

1. Make a project: `blood new app && cd app`
2. Replace `package.blood` with this:

   ```blood
   Package {
       name: "app"
       deps: [
           Dep { name: "gcs", source: .Git { url: "https://github.com/seiflotfy/blood-objstore.git", tag: "v0.1.0", path: "gcs" }, caps: [.Clock, .Env, .Fs, .Net, .Process, .Random, .Scheduler] },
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
           let token = std.sys.Env.var("GCS_TOKEN") ?? ""
           provide { http.Client.Reactor(http.ClientReactorConfig.default().with_read_chunk_bytes(262_144)) } {
               provide { gcs.Auth.Token(token.clone()), gcs.Bucket(gcs.Config { bucket: "my-bucket" }) } {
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

4. Get a token, which lasts an hour: `export GCS_TOKEN=$(gcloud auth print-access-token)`
5. Run it: `blood pkg lock && blood run app.main`

You should see:

```text
first: true, second: false
```

The second write lost because the object had changed since `now` was read. For the other calls, see the [common calls](../README.md#common-calls).

## Pick how to sign in

| Where it runs | Layer |
|---|---|
| Anywhere, for up to an hour | `gcs.Auth.Token(token)` |
| Your machine, after `gcloud auth application-default login` | `gcs.Auth.Default(gcs.credentials_path())` |
| A Google Cloud machine | `gcs.Auth.Default("")` |
| An emulator or a public bucket | `gcs.Auth.None` |

`Auth.Default` renews its own tokens. It has been tested with scripted answers only, never against Google.

Service account key files don't work. They need RSA signatures, which Blood has no code for yet.

On a Google Cloud machine, tokens come over plain HTTP from a private address, which Blood's client refuses. Allow both on the client: `.with_allow_http(true).with_allow_private_ips(true)`. An emulator needs the same.

## What to know

- An upload is always one request. Go splits uploads of 16 MB and more, and can resume them.
- Google allows about one write a second to the same object.
- The ETag is the object's generation number.

## Coming from Go

Error messages match Go's. Retries differ on purpose:

| Request | Blood sends it again after | Go sends it again after |
|---|---|---|
| Conditional write | 429 | 408, 429 and 5xx |
| Plain write | 429 | nothing |
| Delete | 429, or no answer | nothing |

A conditional write that failed may have landed. Sent again, it finds its own object and reports a race you won as lost.

## Run the tests

In this folder, `blood test` needs no network. To also run the conformance checks on [fake-gcs-server](https://github.com/fsouza/fake-gcs-server), start it and set its address:

```sh
OBJSTORE_TEST_GCS=http://127.0.0.1:4443 blood test --timeout 60
```

## Credit and license

The design, the error messages and most of the tests come from axiomhq/objstore, at commit `375518b`. Axiom has no part in this port, so report problems with it here.

It is MIT licensed. The license is in [LICENSE-go-objstore](LICENSE-go-objstore).

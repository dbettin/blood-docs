# azure

Azure Blob Storage for [blood-objstore](../README.md), ported from the Go library [axiomhq/objstore](https://github.com/axiomhq/objstore) by Axiom.

**Blood's TLS and crypto code has not been audited.** Don't send secrets through it in production yet.

## Try it

You need a storage account, one of its access keys and a container.

1. Make a project: `blood new app && cd app`
2. Replace `package.blood` with this:

   ```blood
   Package {
       name: "app"
       deps: [
           Dep { name: "azure", source: .Git { url: "https://github.com/seiflotfy/blood-objstore.git", tag: "v0.1.0", path: "azure" }, caps: [.Clock, .Env, .Fs, .Net, .Process, .Random, .Scheduler] },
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

3. Replace `main.blood` with this, with your account and container:

   ```blood
   namespace app

   pub fn main() fails { std.sys.IoError, objstore.Error } {
       provide { std.sys.Host, std.tasks.PoolTasks, http.DnsLookup } {
           let key = std.sys.Env.var("AZURE_STORAGE_KEY") ?? ""
           provide { http.Client.Reactor(http.ClientReactorConfig.default().with_read_chunk_bytes(262_144)) } {
               provide { azure.Container(azure.Config { url: "https://ACCOUNT.blob.core.windows.net/CONTAINER", account: "ACCOUNT", key: key.clone() }) } {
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

4. Set `AZURE_STORAGE_KEY` to the access key.
5. Run it: `blood pkg lock && blood run app.main`

You should see:

```text
first: true, second: false
```

The second write lost because the object had changed since `now` was read. For the other calls, see the [common calls](../README.md#common-calls).

## Sign in without the account key

Set `sas` to a shared access signature, the part of its URL after the `?`. Leave out `account` and `key`.

Microsoft Entra ID tokens don't work yet.

## What to know

- To list everything, call `objstore.list`. Azure can't start a listing at a key, so each `list_page` reads every page before it again.
- For an emulator such as Azurite, allow plain HTTP and private addresses on the client: `.with_allow_http(true).with_allow_private_ips(true)`.
- It has been tested on Azurite, never against Azure.

## Coming from Go

Error messages match Go's, except that a range outside the blob gets a shorter one, and URLs in messages escape `+`, `&` and `=`.

A conditional write is sent again only after a 429. Go also resends after a 408 or a 5xx. By then the write may have landed, so it finds its own blob and reports a race you won as lost.

## Run the tests

In this folder, `blood test` needs no network. To also run the conformance checks on Azurite with the account `objstore`, start it and set its address:

```sh
OBJSTORE_TEST_AZURE=http://127.0.0.1:10000 blood test --timeout 60
```

## Credit and license

The design, the error messages and most of the tests come from axiomhq/objstore, at commit `375518b`. Axiom has no part in this port, so report problems with it here.

It is MIT licensed. The license is in [LICENSE-go-objstore](LICENSE-go-objstore).

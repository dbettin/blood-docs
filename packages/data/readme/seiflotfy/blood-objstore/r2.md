# r2

Cloudflare R2 for [blood-objstore](../README.md), from inside a Worker. Ported from the Go library [axiomhq/objstore](https://github.com/axiomhq/objstore) by Axiom.

Your Blood code runs as WebAssembly and uses the Worker's own bucket binding, so it needs no access keys. Outside a Worker, use [s3](../s3/README.md#use-another-service).

## Try it

This Worker counts its visits in R2. You need `wasm-ld` (`brew install lld`) and Node.

1. Make a project: `blood new app && cd app && mkdir src`
2. Replace `package.blood` with this:

   ```blood
   Package {
       name: "app"
       deps: [
           Dep { name: "r2", source: .Git { url: "https://github.com/seiflotfy/blood-objstore.git", tag: "v0.1.0", path: "r2" }, caps: [.Clock, .Fs, .Random], allow_ffi: true },
           Dep { name: "objstore", source: .Git { url: "https://github.com/seiflotfy/blood-objstore.git", tag: "v0.1.0", path: "objstore" }, caps: [.Clock, .Fs, .Random] },
       ]
       ffi: Ffi { symbols: ["visit"] }
   }
   ```

3. Replace `main.blood` with this:

   ```blood
   namespace app

   /// Adds one to the object `visits` and returns the new count.
   fn count() -> u64 needs { objstore.Backend } fails { objstore.Error } {
       loop {
           let now = try objstore.get_with_etag("visits")
           match now {
               .Ok(o) => {
                   let n = (std.num.parse_u64(std.text.from_utf8_slice(o.data) ?? "") ?? 0) + 1
                   if objstore.put_if_match("visits", std.bytes.of_str("$n"), o.etag)? { return n }
               }
               .Err(e) => {
                   if e.kind != .NotFound { fail e }
                   if objstore.put_if_absent("visits", std.bytes.of_str("1"))? { return 1 }
               }
           }
           // Another request won. Read again.
       }
   }

   @export("visit")
   pub fn visit() -> u32 {
       provide { r2.Imports, r2.Binding.Worker } {
           provide { r2.Bucket } { (count() catch { _ => 0 }).to_u32() }
       }
   }
   ```

4. Save this as `src/index.mjs`:

   ```js
   import { instantiate } from "./r2.mjs";
   import module from "./app.wasm";

   export default {
     async fetch(request, env) {
       const app = await instantiate(module, env.BUCKET);
       return new Response(`Visit ${await app.call("visit")}\n`);
     },
   };
   ```

5. Save this as `wrangler.jsonc`:

   ```json
   {
     "name": "visits",
     "main": "src/index.mjs",
     "compatibility_date": "2026-07-01",
     "r2_buckets": [{ "binding": "BUCKET", "bucket_name": "visits" }]
   }
   ```

6. Build and start it:

   ```sh
   curl -o src/r2.mjs https://raw.githubusercontent.com/seiflotfy/blood-objstore/v0.1.0/r2/r2.mjs
   blood pkg lock
   blood build app --target wasm32-unknown-unknown --emit cdylib -o src/app.wasm
   npx wrangler dev
   ```

Open the address it prints. The page says `Visit 1`, then counts up. `wrangler dev` keeps the bucket on your machine.

## What to know

- Call `instantiate` once per request, as above. Calls on one instance run one after the other.
- A failed write is never sent again, and it may still have landed. Read the object to see.
- `drop_bucket` always fails, and `ensure_bucket` only checks that the bucket answers. A binding can't create or delete buckets.
- Blood code waits for R2 through [JavaScript Promise Integration](https://github.com/WebAssembly/js-promise-integration), so the runtime has to have it. Cloudflare's `workerd` does.

It has been tested on Cloudflare's local runtime, never on a deployed Worker.

## Run the tests

In this folder, `blood test` checks what the package asks for and how it reads the answers. To run Go's tests on a real local bucket:

```sh
cd testdata && npm ci && npm test
```

## Coming from Go

Operations, error messages and limits match Go's. Go also checks that a cancelled read releases its body. That test isn't here, because Blood can't be cancelled while it waits for R2.

## Credit and license

The design, the error messages and most of the tests come from axiomhq/objstore, at commit `375518b`. Axiom has no part in this port, so report problems with it here.

It is MIT licensed. The license is in [LICENSE-go-objstore](LICENSE-go-objstore).

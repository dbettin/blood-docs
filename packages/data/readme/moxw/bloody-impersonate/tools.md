# bloody-impersonate

A **zero-C, pure-Blood** browser-impersonating TLS + HTTP/2 client library, inspired by [curl-impersonate](https://github.com/lexiforest/curl-impersonate), [curl_cffi](https://github.com/lexiforest/curl_cffi), and Go's [utls](https://github.com/refraction-networking/utls) + [fhttp](https://github.com/bogdanfinn/fhttp). The Blood package is `bloody_impersonate`.

> [!WARNING]
> Blood's `std.crypto` and `pkg/tls` are pre-alpha and unaudited, and so is the cryptography here (ML-KEM-768 included). Don't trust this library with anything secret.

## Try it

[Install Blood](https://github.com/anomalyco/blood#get-started) v0.0.25, then:

```sh
git clone https://github.com/moxw/bloody-impersonate
cd bloody-impersonate
blood run bloody_impersonate.examples.fetch.main
```

## Fetch a page as Chrome

```blood
let s = bloody_impersonate.Session.new(bloody_impersonate.SessionOptions { profile: .Chrome154 })?
defer { s.close() }
let r = s.get("https://tls.peet.ws/api/all")?
r.status             // 200
r.header("server")   // .Some("...")
r.body               // decoded: gzip, deflate, br or zstd
r.text()?            // the same, as a string
```

Blood has no imports, so names from this package take the `bloody_impersonate.` prefix. A `Session` keeps cookies and connections, follows redirects, and speaks HTTP/2 or HTTP/1.1, whichever the server picks. It sends each header its browser sends, in the browser's order, and carries one request at a time, so concurrent tasks each need their own. For more than `get` and `post`:

```blood
s.request(bloody_impersonate.Request {
    url: "https://example.com/api/cart"
    method: "POST"
    headers: [
        bloody_impersonate.Header { name: "Content-Type", value: "application/json" }
        bloody_impersonate.Header { name: "Referer", value: "https://example.com/shop" }   // Origin and Sec-Fetch-Site follow from it
        bloody_impersonate.Header { name: "Accept-Language", value: "de-DE,de;q=0.9" }     // replaces the browser's own, in place
    ]
    body: std.bytes.of_str("{}")
    mode: .Fetch   // a script's fetch; the default is .Navigate, a page load
})?
```

A long body can be read as it arrives. The checker makes sure you close it:

```blood
let page = s.open(bloody_impersonate.Request { url: "https://example.com/big.json" })?
defer { page.close(mut s) }
let part = std.bytes.Bytes.new()
while page.read(mut part)? {
    use_it(part)
    part.clear()
}
```

`bloody_impersonate.SessionOptions { proxy: .Some(bloody_impersonate.Proxy.parse("http://user:pass@host:8080")?) }` goes through a proxy: `http://` (CONNECT), `socks5://`, or `socks5h://`, which leaves name lookups to the proxy.

A failed request says why: `RequestError` has `is_timeout`, `is_dns`, `is_cert` and `is_proxy`. `is_proxy` means the proxy answered but opened no tunnel; one that can't be reached is a plain connection error. `SessionOptions.timeout_ms` (30 seconds by default) doesn't cover looking up a host's name. Four small programs are in `examples/`.

From a shell: `blood run bloody_impersonate.get.main -- https://example.com firefox160`, with a proxy as a third argument.

## Status

Early. Checked live on 2026-12-26: `tls.peet.ws` reports the JA4 below and the expected HTTP/2 fingerprint for all 28 profiles. Five large sites answered 403 to Blood's own HTTP client and 200 to this one. No client gets past every check: sites also score your IP address, and some ask for JavaScript.

See [DESIGN.md](DESIGN.md) for how it works and what is missing.

## Speed

Next to libcurl-impersonate 2.5.0, per request. Lower is better:

| Request | CPU: curl-impersonate | CPU: this library | Time: curl-impersonate | Time: this library |
|---|---|---|---|---|
| 1 KB on an open connection | 64 µs | **28 µs** | 118 µs | **79 µs** |
| 1 KB on a new connection | 766 µs | **417 µs** | 1,110 µs | **790 µs** |
| 100 KB on an open connection | 175 µs | **119 µs** | 263 µs | **221 µs** |
| 100 MB download | 84 ms | **77 ms** | **107 ms** | 126 ms |

Both sent the same Chrome 154 request over HTTP/2 and TLS 1.3 (AES-128-GCM, X25519MLKEM768) to nginx on the same machine, a Ryzen 7 5800X, and both checked the certificate. These are medians of 24 to 36 runs taken in turn on 2026-12-27, with a release build from Blood v0.0.24 and other work running on the machine. Over a real network, waiting on the server hides most of this.

## Profiles

| Profile | JA4 |
|---|---|
| `chrome100`, `chrome110`, `edge101` | `t13d1516h2_8daaf6152771_e5627efa2ab1` |
| `chrome123`, `chrome124`, `chrome131`, `chrome131_android` | `t13d1516h2_8daaf6152771_02713d6af862` |
| `chrome133a`, `chrome136`, `chrome142` | `t13d1516h2_8daaf6152771_d8a2da3f94cd` |
| `chrome150` | `t13d1516h2_8daaf6152771_806a8c22fdea` |
| `chrome154` | `t13d1517h2_8daaf6152771_cb7bf5808d99` |
| `firefox133` | `t13d1716h2_5b57614c22b0_eeeea6562960` |
| `firefox135`, `firefox144` | `t13d1717h2_5b57614c22b0_3cbfd9057e0d` |
| `firefox160` | `t13d1517h2_8daaf6152771_3cbfd9057e0d` |
| `tor145` | `t13d1513h2_8daaf6152771_748f4c70de1c` |
| `safari170`, `safari172_ios` | `t13d2014h2_a09f3c656075_14788d8d241b` |
| `safari180`, `safari184`, and each with `_ios` | `t13d2014h2_a09f3c656075_e42f34c56612` |
| `safari260` | `t13d2014h2_a09f3c656075_d0a99439f9b1` |
| `safari260_ios` | `t13d2015h2_a09f3c656075_c258b721e490` |
| `safari2601`, `safari270`, `safari270_ios` | `t13d2013h2_a09f3c656075_7f0f34a4126d` |

`chrome`, `edge`, `firefox`, `safari` and `tor` name the newest of each. Profiles that share a JA4 differ elsewhere: key shares, HTTP/2 settings or headers.

To see what any client sends, run `blood run bloody_impersonate.capture.main -- 8443` and open `https://localhost:8443/`. The server signs its own certificate, so the browser will warn you first; continue past the warning. It answers with JA3, JA4, the HTTP/2 fingerprint and the headers in order, like `tls.peet.ws`, but on your machine.

## Use it from your package

Add this to your `package.blood`, with the full 40-character hash of the commit you want in place of `<commit>`, then run `blood pkg lock`:

```blood
deps: [
    Dep {
        name: "bloody_impersonate"
        source: .Git { url: "https://github.com/moxw/bloody-impersonate", rev: "<commit>" }
        caps: [.Clock, .Fs, .Net, .Process, .Random, .Scheduler]
    }
]
grants: [
    Grant { via: ["bloody_impersonate", "tls"], caps: [.Fs] }
    Grant { via: ["bloody_impersonate", "http"], caps: [.Clock, .Fs, .Net, .Process, .Random, .Scheduler] }
    Grant { via: ["bloody_impersonate", "http", "schedule"], caps: [.Clock] }
    Grant { via: ["bloody_impersonate", "http", "tls.io"], caps: [.Fs, .Net] }
]
```

Most of these are what `pkg/http` asks for as a whole. This library uses its cookie jar, URL reader and HTTP/1.1 parser, not its process or scheduler code.

## Write a browser's ClientHello

```blood
let hello = std.bytes.Bytes.new()
bloody_impersonate.Profile.Chrome136.hello().write_into("example.com", seed, mut hello)?
```

`seed` is 32 fresh random bytes; GREASE, extension order and keys all come from it.

## Fingerprint one

```blood
let hello = bloody_impersonate.ClientHello.parse(bytes)?
hello.ja3()?   // MD5, in the order sent
hello.ja3n()?  // MD5, extensions sorted
hello.ja4()?   // t13d1516h2_...
```

## Develop

Needs Blood v0.0.25.

```sh
blood test
blood check && blood lint
```

## Credits

- **[curl-impersonate](https://github.com/lexiforest/curl-impersonate)**, started by [lwthiker](https://github.com/lwthiker/curl-impersonate) and continued by lexiforest. Most browser profiles here follow its published browser signatures, and the tests check against them.
- **[uTLS](https://github.com/refraction-networking/utls)** was the second source for the TLS details.
- **[curl_cffi](https://github.com/lexiforest/curl_cffi)** set the profile names, such as `chrome131_android`.

The facts about each browser come from these projects and from our own captures. The code is written from scratch in Blood.

## License

MIT

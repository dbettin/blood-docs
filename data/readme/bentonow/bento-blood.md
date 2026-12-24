# Send emails with Blood Lang and Bento

Send transactional emails from a [Blood](https://blood-lang.org/) app with the [Bento](https://bentonow.com/) email API. The Bento SDK for Blood also lets you manage subscribers and track events that trigger email automations.

> [!WARNING]
> Experimental. Blood's [TLS and cryptography are unaudited](https://github.com/anomalyco/blood/tree/v0.0.19/pkg/http). Use test credentials and test data only. Never put a Bento secret key in browser or mobile code.

## Install the Bento SDK for Blood

Use [Blood 0.0.19](https://github.com/anomalyco/blood/releases/tag/v0.0.19). Add these entries to your app's `package.blood`. If you use a workspace, put `grants` in `workspace.blood`.

```blood
deps: [
    Dep { name: "bento", source: .Git { url: "https://github.com/bentonow/bento-blood.git", branch: "main" }, caps: [.Clock, .Fs, .Net, .Process, .Random, .Scheduler] }
    Dep { name: "http", source: .Blood, caps: [.Clock, .Fs, .Net, .Process, .Random, .Scheduler] }
]
grants: [
    Grant { via: ["http", "schedule"], caps: [.Clock] }
    Grant { via: ["http", "tls"], caps: [.Fs] }
    Grant { via: ["http", "tls.io"], caps: [.Fs, .Net] }
]
```

Both dependencies need the capabilities that Blood's HTTP package declares. Run `blood pkg lock` and commit `package.lock` to pin the versions.

## Send a transactional HTML email in Blood

This example sends an order confirmation to a local HTTP stub. Add it to your app and run `blood test`. The test passes when the SDK posts to Bento's email endpoint with the expected site UUID. No email leaves your machine.

```blood
test "send an order confirmation" {
    let client = bento.Client.new("public", "secret", "site")
    let email = bento.Email {
        from: "orders@example.com",
        to: "reader@example.com",
        subject: "Order 42 confirmed",
        html_body: "<p>Thanks for your order. We'll email you when it ships.</p>",
        transactional: true,
    }
    let route = http.StubRoute.text(.Post, .Target { target: "/api/v1/batch/emails?site_uuid=site" }, 200, "{\"results\":1}")
    provide { http.Client.Stub(http.ClientStubConfig.empty().with_route(move route)) } {
        assert (client.send_email(email) ?? "") == "{\"results\":1}"
    }
}
```

For a network request, use the client and HTTP provider in [Look up a subscriber](#look-up-a-subscriber). Call `client.send_email(email)` with a sender listed as an author on your Bento site.

## Track a signup for email automation

Use `client.track` to record a custom event. This test checks the request locally without triggering a workflow.

```blood
test "track a signup" {
    let client = bento.Client.new("public", "secret", "site")
    let route = http.StubRoute.text(.Post, .Target { target: "/api/v1/batch/events?site_uuid=site" }, 200, "{\"results\":1}")
    provide { http.Client.Stub(http.ClientStubConfig.empty().with_route(move route)) } {
        let event = bento.Event { email: "reader@example.com", event_type: "Signed Up" }
        assert (client.track(event) ?? "") == "{\"results\":1}"
    }
}
```

## Look up a subscriber

Set `BENTO_PUBLISHABLE_KEY`, `BENTO_SECRET_KEY`, and `BENTO_SITE_UUID` in your server's environment. See [Bento authentication](https://bentonow.com/docs/authentication).

This example exits with status 0 for a successful lookup, including an empty `{}` when the subscriber doesn't exist. It exits with status 1 on failure.

```blood
pub fn main() -> u8 {
    provide { std.sys.Host } {
        let key = std.sys.Env.var("BENTO_PUBLISHABLE_KEY") ?? ""
        let secret = std.sys.Env.var("BENTO_SECRET_KEY") ?? ""
        let site = std.sys.Env.var("BENTO_SITE_UUID") ?? ""
        let client = bento.Client.new(key, secret, site)
        provide { http.DnsLookup, http.ClientFetch(http.ClientFetchConfig.default()) } {
            let result: Option<str> = try client.find_by_email("reader@example.com")
            if result.is_some() { 0 } else { 1 }
        }
    }
}
```

## Bento API methods and errors

The SDK covers all 90 operations in the [Bento API specification](https://github.com/bentonow/api/blob/0c76b651affbe22d0117d5e73ca8a00544280628/bento-api.yaml).

- `client.subscribe(email)` creates a subscriber and can trigger automations. Use `client.import_subscribers(body)` for imports.
- `client.track(event)` sends one `bento.Event`. Pass `details` and `fields` as JSON object strings.
- `client.send_email(email)` sends one `bento.Email` with `from`, `to`, `subject`, and `html_body`. The sender must be a site author. `transactional` defaults to `false`.
- For batch requests and other endpoints, see [all methods and filters](operations.blood). Pass the complete JSON request object as a string. The client adds `site_uuid` where required. Image uploads use the JSON format.

Methods return JSON strings, or `""` for HTTP 204. Check batch responses for item failures even on HTTP 200. For non-2xx responses, `bento.ApiError` includes `status`, `code`, `message`, `body`, and `retry_after`. Avoid logging response bodies that contain personal data. The SDK never retries automatically.

## Test or update the SDK

Run `sh script/test` with Blood 0.0.19 on your path. The tests use HTTP stubs.

Run `ruby script/generate.rb --check` to compare the generated files with the pinned public specification. To update the API, change `REVISION` in `script/generate.rb`, run `ruby script/generate.rb`, review the diff, and rerun the tests.

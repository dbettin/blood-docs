![blood-mail: a flying envelope sealed with a drop of blood](assets/banner.png)

# blood-mail

Email for [Blood](https://github.com/anomalyco/blood). Write a message once, then send it through any of 15 providers or your own SMTP server.

[For agents](#for-agents) · [Providers](#providers) · [Quick start](#quick-start) · [HTML](#html) · [SMTP](#smtp) · [Errors](#errors) · [Speed](#speed) · [Security](#security) · [Testing](#testing)

> [!WARNING]
> Blood is pre-alpha and its TLS code is unaudited. Do not use this for mail that matters yet.

## For agents

Teach your coding agent to install, use and test blood-mail:

```sh
npx skills add simciudev/blood-mail
```

It works with Claude Code, Codex and other agents. Without Node.js, paste this to your agent:

```text
Read https://raw.githubusercontent.com/simciudev/blood-mail/main/skills/blood-mail/SKILL.md and use it to add email to this project.
```

## Providers

| Provider | Set up with | Send later | Tags | Inline images |
|---|---|:-:|:-:|:-:|
| [Amazon SES](https://aws.amazon.com/ses/) | `mail.api.ses(region, key_id, secret)` | no | 50 | yes |
| [Brevo](https://www.brevo.com) | `mail.api.brevo(key)` | yes | any | no |
| [MailerSend](https://www.mailersend.com) | `mail.api.mailersend(token)` | yes | 5 | yes |
| [Mailjet](https://www.mailjet.com) | `mail.api.mailjet(key, secret)` | no | 1 | yes |
| [MailPace](https://mailpace.com) | `mail.api.mailpace(token)` | no | any | yes |
| [Mailtrap](https://mailtrap.io) | `mail.api.mailtrap(token)` | no | 1 | yes |
| [Postmark](https://postmarkapp.com) | `mail.api.postmark(token)` | no | 1 | yes |
| [Resend](https://resend.com) | `mail.api.resend(key)` | yes | 75 | yes |
| [SendGrid](https://sendgrid.com) | `mail.api.sendgrid(key)` | yes | 10 | yes |
| [SMTP2GO](https://www.smtp2go.com) | `mail.api.smtp2go(key)` | yes | no | yes |
| [ZeptoMail](https://www.zoho.com/zeptomail/) | `mail.api.zeptomail(token)` | no | no | yes |
| [Azure Communication Services](https://learn.microsoft.com/en-us/rest/api/communication/email/email/send) | `mail.api.azure(resource, token)` | no | no | yes |
| [Cloudflare Email Service](https://developers.cloudflare.com/email-service/get-started/send-emails/) | `mail.api.cloudflare(account_id, token)` | no | no | yes |
| [Gmail](https://developers.google.com/workspace/gmail/api/guides/sending) | `mail.api.gmail(token)` | no | no | yes |
| [Microsoft Graph](https://learn.microsoft.com/en-us/graph/api/user-sendmail) | `mail.api.graph(token)` | no | no | yes |
| Any SMTP server | `mail.smtp.server(host)` | no | no | yes |

All of them send HTML, plain text, attachments, cc, bcc (except Graph) and reply-to. If a message uses something its provider lacks, or has more recipients, bytes or tags than the provider documents, it fails with a clear error before anything is sent. Brevo and MailerSend have no field for the type of a file, so they go by its name.

Azure, Cloudflare, Gmail and Graph need `v0.2.0` or newer. Supply current access tokens from your application and refresh them there.

- Azure takes the resource name alone and a Microsoft Entra access token for Communication Services. Use a bare sender address and configure its display name in Azure. The receipt ID tracks the send operation.
- Cloudflare needs an account ID and an Email Sending Write token. Check recipient outcomes before retrying an `Unknown` result.
- Gmail needs a user token with `gmail.send`. Graph uses delegated `Mail.Send` with `/me/sendMail` and returns an empty receipt ID on acceptance.
- Gmail reads recipients from the submitted MIME, including Bcc. Use the normal `mail.encode` for direct delivery to keep Bcc private.
- Graph refuses messages with Bcc. Its docs do not say that hidden recipients get a MIME message, so an error is safer than mail that never arrives.

So far only Resend has been tested with a real account. SMTP is tested with a local server, and the other providers with simulated answers.

**Does not work:** Mailgun, and Postmark over SMTP. Blood only speaks TLS 1.3, and these servers did not accept it when checked in December 2026.

## Quick start

**1. Add the packages.** This `package.blood` is for the providers above. For SMTP, see [other setups](#other-setups).

```blood
Package {
    name: "app"
    entry: "app.main"
    caps: [.Clock, .Env, .Fs, .Net, .Process, .Random, .Scheduler, .Stdio]
    deps: [
        Dep { name: "mail", source: .Git { url: "https://github.com/simciudev/blood-mail.git", tag: "v0.3.0", path: "mail" }, caps: [.Clock] }
        Dep { name: "mail.html", source: .Git { url: "https://github.com/simciudev/blood-mail.git", tag: "v0.3.0", path: "mail/html" }, caps: [.Clock] }
        Dep { name: "mail.api", source: .Git { url: "https://github.com/simciudev/blood-mail.git", tag: "v0.3.0", path: "mail/api" }, caps: [.Clock, .Fs, .Net, .Process, .Random, .Scheduler] }
        Dep { name: "http", source: .Blood, caps: [.Clock, .Fs, .Net, .Process, .Random, .Scheduler] }
    ]
    // Blood asks you to approve network and file access by hand.
    grants: [
        Grant { via: ["http", "schedule"], caps: [.Clock] }
        Grant { via: ["http", "tls"], caps: [.Fs] }
        Grant { via: ["http", "tls.io"], caps: [.Fs, .Net] }
    ]
}
```

**2. Send a message.** Put this in `main.blood`:

```blood
namespace app

fn send_welcome(name: str, to: str) -> mail.Receipt needs { mail.Mailer } fails { mail.Error } {
    let body = mail.html.page([
        mail.html.heading("Welcome, $name"),
        mail.html.text("Your account is ready."),
        mail.html.button("Open Acme", "https://acme.com"),
    ], preview: "Your account is ready")?

    mail.Mailer.send(mail.Message.new("Acme <hi@acme.com>", to, "Welcome").with_body(body))?
}

pub fn main() fails { mail.Error, NotFound, std.sys.IoError } {
    provide { std.sys.Host } {
        let provider = mail.api.resend(std.os.env("RESEND_API_KEY")?)

        provide { std.tasks.PoolTasks, http.DnsLookup, http.Client.Live, mail.api.Api(provider) } {
            let receipt = send_welcome("Ana", "ana@example.com")?
            std.sys.Stdio.write_out("sent: ${receipt.id}\n")?
        }
    }
}
```

**3. Run it.** Use a sender address your provider has verified.

```sh
blood pkg lock
RESEND_API_KEY=re_... blood run
```

To change provider, change the one line that starts with `let provider`. `send_welcome` stays the same.

## HTML

`mail.html.page` turns blocks into an email that works on phones and in dark mode, with a plain text version.

| Block | Shows |
|---|---|
| `heading(text)`, `text(text)`, `note(text)` | A title, a paragraph, small print |
| `button(label, url)`, `link(label, url)` | A button, a link |
| `image(src, alt, width)` | A picture, never wider than the text |
| `list(items)` | A bulleted list |
| `code(text)` | A large one-time code |
| `divider()` | A line |
| `raw(html)`, `embed(body)` | Your own HTML, a filled template |

Change colors, font and width with `page([...], theme: mail.html.Theme { button: "#b00d1a" })`.

<details>
<summary><b>Where the blocks were tested</b></summary>

Every block was sent through real mail apps with [Unspam](https://unspam.email/email-preview) in December 2026.

| Mail app | Result |
|---|---|
| Outlook 2010, 2013 | Centered layout, visible bullets, padded buttons and images within the column. Square corners |
| Outlook 2007 | Centered layout and square corners. Button font and list indent changed after the preview |
| Outlook 2003, Windows Live Mail 2012 | Readable. Content is as wide as the window, with square corners |
| Windows 10 Mail, light and dark | Good. Square corners, and the button's label is underlined |
| iCloud, Android 9, Thunderbird, eM Client, Postbox, Zimbra Desktop | Good |
| Mailbird and Zoho, light and dark | Good. In dark mode they pick some colors themselves |
| Roundcube, Onet, o2, Seznam | Good |

We checked Outlook 2016 in plain text only. HTML rendering remains unverified in classic Outlook 2016 and later, new Outlook, Gmail, Apple Mail and Yahoo. The dark mode rules for Outlook.com and Outlook mobile also need testing.

</details>

**Your own HTML with fields:**

```blood
let t = mail.html.Template.parse("<h1>Invoice {{number}}</h1>")?
let body = t.fill([("number", "42")])?
```

`{{number}}` is made safe for where it stands, so it can hold text from users. In a link it cannot run code or change the host. `{{{number}}}` goes in as it is, so only use it for HTML you trust.

Parse a template once and call `fill` for each message.

## SMTP

```blood
let config = mail.smtp.server("smtp.example.com").with_login(user, password)

provide { mail.smtp.Smtp(config) } { send_welcome("Ana", "ana@example.com")? }
```

| Option | What it does |
|---|---|
| none | TLS on port 465 |
| `.with_starttls()` | STARTTLS, on port 587 unless you set another. Stops if the server does not offer it |
| `.with_port(port)` | Another port |
| `.with_ca_pem(pem)` | Trusts a private certificate authority |
| `.with_plain(port)` | No TLS. Only sends a password to a server on this machine |
| `.check_login()` | Tests the settings without sending |

If the server refuses one recipient, nobody gets the message. `Smtp` keeps its connection open for 30 seconds, so the next message skips connecting, TLS and the login.

## Errors

| Error | Was it sent? | What to do |
|---|---|---|
| `Invalid` | No | Fix the message |
| `Rejected` | No | Check the key, the sender's domain and the recipient |
| `Unavailable` | No | Try again later |
| `Unknown` | Maybe | Check the provider's dashboard before sending again |

Two layers handle failures for you. Add them after the first one in `provide`:

- `mail.Mailer.Retry(mail.RetryPolicy {})` tries again after `Unavailable`. It starts no new try after a minute, or after `total_ms`.
- `mail.api.Backup(provider)` or `mail.smtp.Backup(config)` sends through a second service after `Unavailable` or `Rejected`.

Neither sends again after `Unknown`, so nobody gets the same email twice. If a provider blocks a recipient who bounced or complained, you get `Invalid`, and the backup does not write to them.

## Speed

Building an email takes microseconds. The time goes to the network, so reuse connections:

- **Providers:** use `http.Client.Live` with `std.tasks.PoolTasks`, as in the quick start. `http.ClientFetch` connects again for every message. For 50 messages with 30 ms of network delay, that took 5.1 s instead of 1.7 s.
- **SMTP:** nothing to do. `Smtp` keeps its connection. The same 50 messages took 5.0 s, and 14.8 s before v0.3.0.
- **Keep one `provide` around all sends.** Connections close when it ends.
- **`send` waits for the answer,** up to 30 seconds per try. Set `.with_timeout_ms(ms)` on the provider or SMTP config, and `total_ms` on the retry policy.

To send many messages, send several at a time:

```blood
/// One result per message, in order. Never send an `Unknown` one again.
fn send_all(messages: Vec<mail.Message>) -> Vec<Result<mail.Receipt, mail.Error>> needs { mail.Mailer, std.tasks.Tasks } {
    std.tasks.for_n_bounded(messages.len(), 8, { i => try mail.Mailer.send(messages[i]) })
}
```

## Security

Every message is checked before it is sent, whatever sends it:

- **Header injection:** line breaks and control characters are refused in addresses, names, subjects, headers, tags and file names. Custom headers cannot set the sender or recipients.
- **HTML injection:** blocks and `{{field}}` escape their text. Links need `https:`, `http:`, `mailto:` or `tel:`, and fields are refused in scripts, event handlers and unknown attributes.
- **Attachments:** names with slashes, or with hidden characters that disguise the file type, are refused.
- **Keys:** they print as `***`, and stay out of errors. SMTP passwords need TLS, except on this machine.

The tests try these attacks, some with random input. They do not replace an audit, and Blood's own TLS code has not had one.

## Testing

Validate a message and its provider options without connecting or sending. This checks message fields and supported features only. It cannot verify credentials or deliverability.

```blood
mail.check(message)?
mail.api.resend("test").check(message)?
```

`Memory` keeps messages instead of sending them:

```blood
test "sends a welcome" {
    provide { mail.Mailer.Memory } {
        let _ = send_welcome("Ana", "ana@example.com")?
        assert mail.Outbox.sent()[0].subject == "Welcome"
    }
}
```

On a staging server, add `mail.Mailer.Redirect("team@acme.com")` last, and every message goes to that inbox.

## Other setups

<details>
<summary><b>SMTP only</b></summary>

```blood
Package {
    name: "app"
    entry: "app.main"
    caps: [.Clock, .Env, .Fs, .Net, .Random, .Stdio]
    deps: [
        Dep { name: "mail", source: .Git { url: "https://github.com/simciudev/blood-mail.git", tag: "v0.3.0", path: "mail" }, caps: [.Clock] }
        Dep { name: "mail.html", source: .Git { url: "https://github.com/simciudev/blood-mail.git", tag: "v0.3.0", path: "mail/html" }, caps: [.Clock] }
        Dep { name: "mail.smtp", source: .Git { url: "https://github.com/simciudev/blood-mail.git", tag: "v0.3.0", path: "mail/smtp" }, caps: [.Clock, .Fs, .Net, .Random] }
    ]
    grants: [
        Grant { via: ["mail.smtp", "tls"], caps: [.Fs] }
        Grant { via: ["mail.smtp", "tls.io"], caps: [.Fs, .Net] }
    ]
}
```

</details>

<details>
<summary><b>Providers and SMTP together</b></summary>

```blood
Package {
    name: "app"
    entry: "app.main"
    caps: [.Clock, .Env, .Fs, .Net, .Process, .Random, .Scheduler, .Stdio]
    deps: [
        Dep { name: "mail", source: .Git { url: "https://github.com/simciudev/blood-mail.git", tag: "v0.3.0", path: "mail" }, caps: [.Clock] }
        Dep { name: "mail.html", source: .Git { url: "https://github.com/simciudev/blood-mail.git", tag: "v0.3.0", path: "mail/html" }, caps: [.Clock] }
        Dep { name: "mail.smtp", source: .Git { url: "https://github.com/simciudev/blood-mail.git", tag: "v0.3.0", path: "mail/smtp" }, caps: [.Clock, .Fs, .Net, .Random] }
        Dep { name: "mail.api", source: .Git { url: "https://github.com/simciudev/blood-mail.git", tag: "v0.3.0", path: "mail/api" }, caps: [.Clock, .Fs, .Net, .Process, .Random, .Scheduler] }
        Dep { name: "http", source: .Blood, caps: [.Clock, .Fs, .Net, .Process, .Random, .Scheduler] }
    ]
    grants: [
        Grant { via: ["mail.smtp", "tls"], caps: [.Fs] }
        Grant { via: ["mail.smtp", "tls.io"], caps: [.Fs, .Net] }
        Grant { via: ["http", "schedule"], caps: [.Clock] }
    ]
}
```

[examples/main.blood](examples/main.blood) is a program that uses both.

</details>

<details>
<summary><b>Provider details: regions, headers, reply-to</b></summary>

- **Regions:** add `.with_base_url(url)`. SendGrid EU is `https://api.eu.sendgrid.com`, ZeptoMail EU is `https://api.zeptomail.eu`, and Mailtrap's bulk mail is `https://bulk.api.mailtrap.io`. Newer ZeptoMail docs use `https://cpaas.zoho.com`.
- **Temporary AWS credentials:** add `.with_session_token(token)`.
- **Custom headers:** every provider except MailPace.
- **More than one reply-to address:** Amazon SES, Postmark, Resend, ZeptoMail and SMTP.
- **`with_idempotency_key`:** works at Resend, MailPace and Brevo, which send only one message per key. Brevo remembers a key for 30 minutes and answers a repeat with `Unknown`.

</details>

## License

[MIT](LICENSE)

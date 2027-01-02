---
title: Embed the Lab
description: Put a Blood program on your own page that readers can edit and run.
---

Paste this into your page's HTML. The program becomes a small Lab with a Run button.

```html
<pre data-blood-lab>pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError } {
    std.sys.Stdio.write_out("hello from my page\n")?
}</pre>
<script src="https://lab.blooddocs.dev/assets/embed-1.js"
        integrity="{{EMBED_SRI}}"
        crossorigin="anonymous" defer></script>
```

That's the whole setup. Put your own program in the `<pre>`, writing `&lt;` for `<` and `&amp;` for `&` as in any HTML.

For more Labs, add more `<pre data-blood-lab>` blocks. The page needs the script only once.

When a reader presses Run, the Lab's server compiles the program with Blood {{VERSION}}. The program then runs in the reader's browser as WebAssembly.

## Options

| Attribute | Where | What it does |
|---|---|---|
| `data-theme="light"` or `"dark"` | The script | Colours for every Lab on the page. Without it, each Lab follows the reader's system setting. |
| `data-blood-lab-theme` | A block | The same, for one Lab |
| `data-blood-lab-title` | A block | The frame's title, which screen readers announce |
| `data-blood-lab-label` | A block that holds others | The button's text |
| `data-lab` | The script | Another Lab's address, such as `http://localhost:4321` when you run [this site's server](https://github.com/dbettin/blood-docs#build) yourself |

A program without `main` runs its `test` blocks. For blocks you add after the page loads, call `BloodLab.scan(element)`.

## One program in several blocks

If prose splits your program into several blocks, as on [Blood by Example](https://bloodbyexample.com), put `data-blood-lab` on the element around them:

```html
<table data-blood-lab>
  <tr><td>…</td><td><pre>namespace hello</pre></td></tr>
  <tr><td>…</td><td><pre>pub fn main() …</pre></td></tr>
</table>
```

The program is every `<pre>` inside, in order. A "Run in the Blood Lab" button (class `blood-lab-run`) goes after the element. Pressing it opens the Lab in the button's place.

## Without the script

Some wikis and site builders don't allow scripts. Use a frame there. Open your program in the [Lab](https://lab.blooddocs.dev/), press Share, and change `lab.blooddocs.dev/#` in the link to `lab.blooddocs.dev/embed.html#`:

```html
<iframe src="https://lab.blooddocs.dev/embed.html#z=…"
        title="Blood Lab" width="100%" height="360" style="border: 0"
        sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox"
        referrerpolicy="no-referrer" loading="lazy"></iframe>
```

The frame keeps the height you give it. Add `&theme=light` or `&theme=dark` to the link for the colours.

## Security and limits

- The Lab is a frame from lab.blooddocs.dev, and the browser keeps it apart from your site. It can't read your page, its cookies or its storage. The one message it sends your page is its height.
- The `integrity` hash stops a browser from running a changed script. `embed-1.js` never changes (a new version would be `embed-2.js`). You can also serve a copy from your own site.
- The program travels after `#` in the frame's address. Browsers don't send that part to servers, so the Lab's server sees the program only when a reader presses Run.
- A program runs in a Web Worker for up to 5 seconds and can only print. Files, the network, threads and C need [Blood on your computer](https://blooddocs.dev/getting-started.html).
- The server builds one program at a time, with up to four waiting. Past that, a reader who presses Run sees "The compiler is busy with other programs."
- Only the Lab's own pages can ask for a build: `/api/build` returns 403 to any other site.
- If your site sends a Content Security Policy, add `https://lab.blooddocs.dev` to `frame-src` and to `script-src`.

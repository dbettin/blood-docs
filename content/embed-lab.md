---
title: Embed the Lab
description: Put a Blood program on your own page that readers can change and run without leaving it.
---

Add one script to your page and mark a code block with `data-blood-lab`. The block becomes a small Lab, where a reader can edit the program and press Run.

The program compiles on blooddocs.dev and runs in the reader's browser as WebAssembly. The output appears under the code.

## Add the script

Put this before `</body>`:

```html
<script src="https://lab.blooddocs.dev/assets/embed-1.js"
        integrity="{{EMBED_SRI}}"
        crossorigin="anonymous" defer></script>
```

The `integrity` value is the file's SHA-384. If the file a browser gets doesn't match it, the browser won't run it. `embed-1.js` never changes for that reason; a new version will be `embed-2.js`, next to it.

You can also copy the file to your own server. The Labs it adds still come from lab.blooddocs.dev.

## Turn a code block into a Lab

```html
<pre data-blood-lab>pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError } {
    std.sys.Stdio.write_out("hello from my page\n")?
}</pre>
```

The script replaces the `<pre>` with the Lab and takes the program from its text, so write `&lt;` for `<` and `&amp;` for `&`, as in any HTML. A `namespace` line at the top is fine. A program without `main` runs its `test` blocks instead, in order.

## Programs split across several blocks

Some pages spread one program over several blocks, with prose between them. [Blood by Example](https://bloodbyexample.com) puts each piece in a table cell. Put `data-blood-lab` on the element that holds the blocks:

```html
<table data-blood-lab>
  <tr><td class="docs">…</td><td class="code"><pre>namespace hello</pre></td></tr>
  <tr><td class="docs">…</td><td class="code"><pre>pub fn main() …</pre></td></tr>
</table>
```

The element stays as it is, and the program is every `<pre>` inside it, joined in order. A "Run in the Blood Lab" button goes after the element, and pressing it opens the Lab in the button's place. The button has the class `blood-lab-run`, and its style comes from your stylesheet.

## Options

| Attribute | Where | What it does |
|---|---|---|
| `data-theme="light"` or `"dark"` | The script | Colours for every Lab on the page. Without it, each Lab follows the reader's system setting. |
| `data-blood-lab-theme` | A block | The same, for one Lab |
| `data-blood-lab-label` | A block that holds others | The button's text |
| `data-blood-lab-title` | A block | The frame's title, which screen readers announce |
| `data-lab` | The script | Another Lab's address, such as `http://localhost:4321` when you run [this site's server](https://github.com/dbettin/blood-docs#build) yourself |

The script looks for blocks when the page loads. For blocks you add later, call `BloodLab.scan(element)`.

## Without the script

An `<iframe>` works on pages that can't load scripts, such as some wikis and site builders. Open your program in the [Lab](https://lab.blooddocs.dev/), press Share and copy the link. Then change `lab.blooddocs.dev/#` to `lab.blooddocs.dev/embed.html#`:

```html
<iframe src="https://lab.blooddocs.dev/embed.html#z=…"
        title="Blood Lab" width="100%" height="360" style="border: 0"
        sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox"
        referrerpolicy="no-referrer" loading="lazy"></iframe>
```

Without the script, the frame keeps the height you give it, and the editor scrolls. Add `&theme=light` or `&theme=dark` to the link to choose the colours.

## What the Lab can reach on your page

The Lab runs in a frame from lab.blooddocs.dev, a different site from yours. The browser keeps the two apart. The Lab can't read your page, its cookies or its storage, and your page can't read the Lab's.

- The `sandbox` attribute stops the frame from taking your reader to another page, submitting forms or opening dialogs. `allow-popups` is there for the Lab's ↗ link, which opens the full Lab in a new tab.
- The frame stores nothing and listens to no messages. It sends one to your page: how tall it is.
- The program travels after `#` in the frame's address, which browsers don't send to servers. blooddocs.dev sees it only when a reader presses Run. `referrerpolicy="no-referrer"` keeps your page's address from blooddocs.dev too.
- A compiled program runs in a Web Worker with two things from the browser: writing output and exiting. It can't touch the page, the network or files. After 5 seconds the browser stops it.

If your site sends a Content Security Policy, allow the frame with `frame-src https://lab.blooddocs.dev`. To load the script from the Lab, add `https://lab.blooddocs.dev` to `script-src` as well.

## Limits

Each Run is one compile on the docs server, with Blood {{VERSION}}. Nothing compiles until a reader presses Run. The server builds one program at a time with up to four waiting, and answers "busy" past that.

A program gets 5 seconds and can only print. Files, the network, threads and C need [Blood on your computer](getting-started.html).

Only the Lab's own pages can ask for a build. A browser that sends a program to `/api/build` from any other site gets 403, so put the Lab on your page as a frame rather than calling the compiler from your own scripts.

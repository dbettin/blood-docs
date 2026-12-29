// View source, on every page with a .src-btn: a dialog with the files that make the page, from
// the #page-source data the build writes. A file of this repository loads from
// /source/PATH.html, which the docs build highlights. A package's own files load from the package
// site's source browser, and its links open inside the dialog. In the playground and the tour, the
// program in the editor comes first. While the dialog is open the page behind is inert, Tab stays
// inside, Escape closes it and focus goes back to the button. The styles are at the end.
(() => {
  const data = document.getElementById('page-source')
  const btn = document.querySelector('.src-btn')
  if (!data || !btn) return
  const { repo, files } = JSON.parse(data.textContent)
  const $ = (s, el = document) => el.querySelector(s)
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
  const live = $('#play-src, #learn-src')
  const list = (live ? [{ label: live.id === 'play-src' ? 'Your program' : "This lesson's program", path: 'main.blood', live }] : []).concat(files)
  const wide = matchMedia('(min-width: 761px)')

  const root = document.createElement('div')
  root.className = 'srcd'; root.hidden = true
  root.innerHTML = `<div class="srcd-panel" role="dialog" aria-modal="true" aria-labelledby="srcd-title" aria-describedby="srcd-sub">
    <div class="srcd-blood" aria-hidden="true">${[[7, 5, 16, 5.2, 0], [19, 8, 26, 6.4, 1.1], [34, 4, 12, 4.6, 2.3], [58, 7, 22, 7.1, .6], [76, 5, 15, 5.8, 1.8], [91, 9, 30, 6.9, 3]].map(([x, w, h, d, l]) => `<i style="--x:${x}%;--w:${w}px;--h:${h}px;--d:${d}s;--l:-${l}s"></i>`).join('')}</div>
    <div class="srcd-head">
      <div class="srcd-titles"><h2 id="srcd-title">View source</h2><p id="srcd-sub">The files that make this page. Pick one to read it.</p></div>
      <button type="button" class="srcd-close" aria-label="Close"><svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M3.5 3.5l9 9M12.5 3.5l-9 9" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></button>
    </div>
    <div class="srcd-main">
      <div class="srcd-files" role="tablist" aria-label="Files">${list.map((f, i) => `<button type="button" role="tab" id="srcd-tab-${i}" aria-controls="srcd-file" aria-selected="false" tabindex="-1"><span class="srcd-label">${esc(f.label)}</span><span class="srcd-path">${esc(f.path)}</span></button>`).join('')}</div>
      <section class="srcd-file" id="srcd-file" role="tabpanel">
        <div class="srcd-bar"><span class="srcd-name"></span><span class="srcd-lines"></span>
          <span class="srcd-acts"><button type="button" class="srcd-copy">Copy</button><a class="srcd-raw" target="_blank" rel="noopener">Raw</a><a class="srcd-gh" target="_blank" rel="noopener">GitHub ↗</a></span></div>
        <div class="srcd-body" tabindex="0"></div>
      </section>
    </div>
    <p class="sr-only" role="status"></p>
  </div>`
  document.body.append(root)
  const panel = $('.srcd-panel', root), tabs = [...root.querySelectorAll('[role="tab"]')], view = $('.srcd-file', root)
  const body = $('.srcd-body', root), name = $('.srcd-name', root), lines = $('.srcd-lines', root)
  const copyBtn = $('.srcd-copy', root), raw = $('.srcd-raw', root), gh = $('.srcd-gh', root), status = $('[role="status"]', root)
  const orient = () => $('[role="tablist"]', root).setAttribute('aria-orientation', wide.matches ? 'vertical' : 'horizontal')
  orient(); wide.addEventListener?.('change', orient)

  // Each loaded page by its URL, and the file shown now: { text, html, raw, github, where, count }.
  const cache = new Map()
  let cur = -1, shown = null, opener = null, asleep = [], loading = 0

  const say = (text) => { status.textContent = ''; setTimeout(() => { status.textContent = text }, 50) }
  const numbered = (n) => Array.from({ length: n }, (_, i) => i + 1).join('\n')
  const countOf = (text) => (text ? text.split('\n').length - (text.endsWith('\n') ? 1 : 0) : 0)

  // A page of the package site's source browser: its file or listing, with what it links to.
  const fromBrowser = (url, html) => {
    const doc = new DOMParser().parseFromString(html, 'text/html')
    const box = $('.src-view', doc) || $('.src-list', doc)
    if (!box) throw new Error('not a source page')
    for (const a of box.querySelectorAll('.ln a')) a.replaceWith(a.textContent)
    for (const el of box.querySelectorAll('[id]')) el.removeAttribute('id')
    for (const a of box.querySelectorAll('a[href]')) a.href = new URL(a.getAttribute('href'), url).href
    const where = [...doc.querySelectorAll('.src-crumbs :is(a, b)')].map((x) => x.textContent).join('/')
    const isFile = box.classList.contains('src-view')
    const code = isFile ? $('.code', box).textContent : ''
    return { html: box.outerHTML, text: code, raw: isFile ? `${url}?raw` : '', github: $('.src-acts a[target]', doc)?.href || '', where, count: isFile ? countOf(code) : 0, list: !isFile }
  }

  async function load(f, url) {
    if (f.live) {
      const text = f.live.value
      const hl = window.BloodRunner?.highlight(text) ?? esc(text)
      return { text, html: `<div class="src-view"><pre class="ln" aria-hidden="true">${numbered(countOf(text))}</pre><pre class="code"><code>${hl}</code></pre></div>`, raw: '', github: '', where: 'main.blood', count: countOf(text) }
    }
    const at = new URL(url || f.url || `/source/${f.path}.html`, location.href).href
    if (cache.has(at)) return cache.get(at)
    const res = await fetch(at)
    if (!res.ok) throw new Error(res.status)
    const html = await res.text()
    let got
    if (f.url) got = fromBrowser(at, html)
    else {
      const box = document.createElement('div')
      box.innerHTML = html
      const text = $('.code', box)?.textContent ?? ''
      got = { html, text, raw: `/source/${f.path}.txt`, github: f.github || repo + f.path, where: f.path, count: countOf(text) }
    }
    cache.set(at, got)
    return got
  }

  async function show(i, url) {
    const f = list[i]
    if (i !== cur) {
      tabs.forEach((t, k) => { t.setAttribute('aria-selected', String(k === i)); t.tabIndex = k === i ? 0 : -1 })
      view.setAttribute('aria-labelledby', tabs[i].id)
      cur = i
    }
    const mine = ++loading
    name.textContent = f.path; lines.textContent = ''
    body.setAttribute('aria-busy', 'true'); body.innerHTML = '<p class="srcd-note">Loading…</p>'
    copyBtn.hidden = raw.hidden = gh.hidden = true
    let got
    try { got = await load(f, url) } catch {
      if (mine !== loading) return
      shown = null
      body.removeAttribute('aria-busy')
      const link = f.github || (f.url ? '' : repo + f.path)
      body.innerHTML = `<p class="srcd-note">This file didn't load.${link ? ` It's on <a href="${esc(link)}" target="_blank" rel="noopener">GitHub</a>.` : ''}</p>`
      return
    }
    if (mine !== loading) return
    shown = got
    name.textContent = got.where || f.path
    lines.textContent = got.list ? 'folder' : `${got.count} line${got.count === 1 ? '' : 's'}`
    body.innerHTML = got.html
    body.removeAttribute('aria-busy')
    body.setAttribute('aria-label', `${got.where || f.path}, ${lines.textContent}`)
    body.scrollTop = 0; body.scrollLeft = 0
    copyBtn.hidden = got.list
    raw.hidden = !got.raw; if (got.raw) raw.href = got.raw
    gh.hidden = !got.github; if (got.github) gh.href = got.github
    return true
  }

  const focusables = () => [...panel.querySelectorAll('button, a[href], [tabindex="0"]')].filter((el) => !el.hidden && el.getClientRects().length && !el.closest('[hidden]'))

  function open() {
    if (!root.hidden) return
    opener = document.activeElement
    root.hidden = false
    root.classList.add('opening')
    setTimeout(() => root.classList.remove('opening'), 300)
    // Everything else on the page sleeps, and wakes as it was.
    asleep = [...document.body.children].filter((el) => el !== root && !el.inert)
    for (const el of asleep) el.inert = true
    btn.setAttribute('aria-expanded', 'true')
    document.documentElement.classList.add('srcd-on')
    show(cur < 0 ? 0 : cur)
    tabs[cur < 0 ? 0 : cur].focus()
  }
  function close() {
    if (root.hidden) return
    root.hidden = true
    for (const el of asleep) el.inert = false
    asleep = []
    btn.setAttribute('aria-expanded', 'false')
    document.documentElement.classList.remove('srcd-on')
    // The live program changes, so it loads again next time.
    if (list[cur]?.live) cur = -1
    ;(opener && opener !== document.body && document.contains(opener) ? opener : btn).focus()
  }

  btn.setAttribute('aria-expanded', 'false')
  for (const b of document.querySelectorAll('.src-btn')) b.addEventListener('click', open)
  root.addEventListener('click', (e) => {
    if (e.target === root || e.target.closest('.srcd-close')) return close()
    const t = e.target.closest('[role="tab"]')
    if (t) return show(tabs.indexOf(t))
    // A folder or file in a package's source opens here; a plain click only.
    const a = e.target.closest('.srcd-body a[href]')
    if (a && list[cur]?.url && a.href.startsWith(new URL(list[cur].url, location.href).href.replace(/[^/]*$/, '')) && !(e.metaKey || e.ctrlKey || e.shiftKey)) {
      e.preventDefault()
      show(cur, a.href).then((ok) => ok && body.focus())
    }
  })
  copyBtn.addEventListener('click', async () => {
    if (!shown) return
    let ok = false
    try { await navigator.clipboard.writeText(shown.text); ok = true } catch {}
    copyBtn.textContent = ok ? 'Copied' : 'Select to copy'
    say(ok ? `Copied ${name.textContent}` : 'Copying was blocked. Select the code to copy it.')
    clearTimeout(copyBtn.t); copyBtn.t = setTimeout(() => { copyBtn.textContent = 'Copy' }, 1400)
  })

  // While the dialog is open it takes every key first, so the page's own shortcuts, such as the
  // tour's arrows, wait. Enter and Space still press the focused button.
  addEventListener('keydown', (e) => {
    if (root.hidden) return
    e.stopPropagation()
    if (e.key === 'Escape') { e.preventDefault(); close(); return }
    if (e.key === 'Tab') {
      const f = focusables(), first = f[0], last = f.at(-1)
      if (!panel.contains(document.activeElement)) { e.preventDefault(); (e.shiftKey ? last : first).focus() }
      else if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus() }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
      return
    }
    const at = tabs.indexOf(document.activeElement)
    if (at < 0) return
    const next = { ArrowDown: at + 1, ArrowRight: at + 1, ArrowUp: at - 1, ArrowLeft: at - 1, Home: 0, End: tabs.length - 1 }[e.key]
    if (next === undefined) return
    e.preventDefault()
    const n = (next + tabs.length) % tabs.length
    tabs[n].focus(); tabs[n].scrollIntoView({ block: 'nearest', inline: 'nearest' })
    show(n)
  }, true)

  const css = document.createElement('style')
  css.textContent = `
.srcd { position: fixed; inset: 0; z-index: 60; display: flex; align-items: center; justify-content: center; padding: 16px; background: rgba(6, 2, 3, .62); }
[data-theme="light"] .srcd { background: rgba(40, 20, 15, .38); }
.srcd-on { overflow: hidden; }
.srcd-panel { width: min(1180px, 100%); height: min(820px, calc(100dvh - 32px)); display: flex; flex-direction: column; background: var(--panel); color: var(--ink); border: 1px solid var(--line-2); border-radius: 12px; box-shadow: var(--shadow); overflow: hidden; overscroll-behavior: contain; font-family: var(--sans); }
.srcd.opening .srcd-panel { animation: srcd-in .22s cubic-bezier(.2, .9, .3, 1.1); }
@keyframes srcd-in { from { opacity: 0; transform: translateY(10px) scale(.98); } }
.srcd-panel { position: relative; }
.srcd-blood { position: absolute; inset: 0 0 auto; height: 6px; background: linear-gradient(var(--red), color-mix(in srgb, var(--red) 80%, #000)); pointer-events: none; z-index: 2; }
.srcd-blood i { position: absolute; top: 3px; left: var(--x); width: var(--w); height: var(--h); margin-left: calc(var(--w) / -2); background: var(--red); border-radius: 0 0 999px 999px; transform-origin: top; animation: srcd-ooze var(--d) ease-in-out var(--l) infinite; }
@keyframes srcd-ooze { 0%, 100% { transform: scaleY(.6); } 55% { transform: scaleY(1); } 70% { transform: scaleY(.75); } }
.srcd-head { position: relative; display: flex; align-items: flex-start; gap: 14px; padding: 26px 20px 14px; border-bottom: 1px solid var(--line); }
.srcd-titles { flex: 1; min-width: 0; }
.srcd-head h2 { margin: 0; font: 500 24px/1.15 var(--cond); letter-spacing: .04em; text-transform: uppercase; color: var(--ink); }
.srcd-head p { margin: 4px 0 0; font-size: 14px; color: var(--ink-2); }
.srcd-close { flex: none; display: grid; place-items: center; width: 36px; height: 36px; border: 1px solid var(--line-2); border-radius: 8px; background: transparent; color: var(--ink-2); cursor: pointer; }
.srcd-close:hover { color: var(--ink); background: var(--panel-2); }
.srcd-main { flex: 1; min-height: 0; display: grid; grid-template-columns: 250px minmax(0, 1fr); }
.srcd-files { overflow-y: auto; padding: 10px; border-right: 1px solid var(--line); display: flex; flex-direction: column; gap: 2px; }
.srcd-files [role="tab"] { display: flex; flex-direction: column; gap: 2px; width: 100%; padding: 8px 10px; border: 0; border-radius: 7px; background: transparent; color: var(--ink); font: inherit; text-align: left; cursor: pointer; }
.srcd-files [role="tab"]:hover { background: var(--panel-2); }
.srcd-files [aria-selected="true"], .srcd-files [aria-selected="true"]:hover { background: var(--red-soft); }
.srcd-label { font-size: 14px; font-weight: 500; }
.srcd-path { font-size: 12px; color: var(--ink-2); overflow-wrap: anywhere; }
.srcd-file { min-width: 0; min-height: 0; display: flex; flex-direction: column; }
.srcd-bar { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 12px; padding: 10px 16px; border-bottom: 1px solid var(--line); font-size: 13px; }
.srcd-name { font-weight: 600; overflow-wrap: anywhere; }
.srcd-lines { color: var(--ink-2); }
.srcd-acts { margin-left: auto; display: flex; gap: 6px; }
.srcd-acts :is(a, button) { font: 12px/1 var(--mono); color: var(--ink-2); background: transparent; border: 1px solid var(--line-2); border-radius: 5px; padding: 7px 10px; cursor: pointer; text-decoration: none; white-space: nowrap; }
.srcd-acts :is(a, button):hover { color: var(--ink); background: var(--panel-2); text-decoration: none; }
.srcd-body { flex: 1; min-height: 0; overflow: auto; background: var(--bg-2); }
.srcd-body:has(.src-view) { background: var(--code-bg); }
.srcd-body:focus-visible { outline-offset: -2px; }
.srcd-body .src-view { display: grid; grid-template-columns: auto minmax(0, 1fr); min-width: max-content; border: 0; border-radius: 0; background: none; overflow: visible; }
.srcd-body .src-view pre { margin: 0; padding: 14px 16px; font: 13px/1.6 var(--mono); background: none; border: 0; border-radius: 0; overflow: visible; white-space: pre; tab-size: 4; }
.srcd-body .src-view { min-height: 100%; }
.srcd-body .src-view .ln { text-align: right; user-select: none; padding-right: 12px; }
.srcd-body code { background: none; border: 0; padding: 0; font: inherit; color: inherit; }
.srcd-body .src-list { list-style: none; margin: 14px 16px; padding: 0; border: 1px solid var(--line); border-radius: 8px; background: var(--panel); }
.srcd-body .src-list li + li { border-top: 1px solid var(--line); }
.srcd-body .src-list a { display: flex; gap: 10px; padding: 9px 14px; color: var(--ink); }
.srcd-body .src-list small { margin-left: auto; color: var(--ink-2); }
.srcd-note { margin: 0; padding: 18px; color: var(--ink-2); }
@media (max-width: 760px) {
  .srcd { padding: 0; align-items: flex-end; }
  .srcd-panel { height: calc(100dvh - 24px); border-radius: 14px 14px 0 0; border-bottom: 0; }
  .srcd-head { padding: 22px 14px 10px; }
  .srcd-head h2 { font-size: 21px; }
  .srcd-head p { font-size: 13px; }
  .srcd-main { grid-template-columns: minmax(0, 1fr); grid-template-rows: auto minmax(0, 1fr); }
  .srcd-files { flex-direction: row; overflow-x: auto; overflow-y: hidden; padding: 8px 10px; border-right: 0; border-bottom: 1px solid var(--line); scrollbar-width: thin; }
  .srcd-files [role="tab"] { flex: none; width: auto; max-width: 70vw; padding: 7px 11px; border: 1px solid var(--line); }
  .srcd-files [aria-selected="true"] { border-color: var(--line-2); }
  .srcd-bar { padding: 8px 12px; }
  .srcd-acts { margin-left: 0; width: 100%; }
  .srcd-acts :is(a, button) { flex: 1; text-align: center; padding: 9px 8px; }
  .srcd-body .src-view pre { font-size: 12px; padding: 12px 10px; }
  .srcd-body { padding-bottom: env(safe-area-inset-bottom); }
}
@media (prefers-reduced-motion: reduce) { .srcd.opening .srcd-panel, .srcd-blood i { animation: none; } }
@media (forced-colors: active) { .srcd-files [aria-selected="true"] { outline: 2px solid Highlight; } }
`
  document.head.append(css)
})()

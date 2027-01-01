// The popup about a new Blood release, on every docs page. Once per release it shows the summary
// in whats-new.json, which the build writes from the releases page and data/releases.json.
// Showing it marks the release as seen, however the reader leaves it, so it shows once in each
// browser. "Don't show new releases" turns it off for good, until the switch on the changelog
// turns it back on. Both are kept in localStorage, which each host name keeps apart, so on
// blooddocs.dev it shows only on blooddocs.dev itself and not on www, the Lab or the tour, which
// serve the same pages. A private tab can't keep either, so it doesn't show there. While it's open
// the page behind is inert, Tab stays inside, Escape closes it and focus goes back where it was.
// With reduced motion it fades in instead of dropping. On the changelog Hemo-chan stands by the
// heading in the newest release's sweater instead. The styles are at the end.
(() => {
  const home = !location.hostname.endsWith('.blooddocs.dev')
  const SEEN = 'news-seen', OFF = 'news-off'
  const get = (k) => { try { return localStorage.getItem(k) } catch { return null } }
  const set = (k, v) => { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v) } catch {} }
  const $ = (s, el = document) => el.querySelector(s)
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
  const still = matchMedia('(prefers-reduced-motion: reduce)')
  const body = document.body
  const docs = new URL('.', new URL($('a.brand')?.getAttribute('href') || '/', location.href))
  const older = (a, b) => { const x = a.split('.').map(Number), y = b.split('.').map(Number); for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return (x[i] || 0) < (y[i] || 0); return false }

  style()

  // The newest release, unless this build's release list is behind its pages and would name a
  // release older than the docs.
  const latest = fetch(new URL('whats-new.json', docs), { cache: 'no-cache' })
    .then((r) => (r.ok ? r.json() : null))
    .then((n) => (n?.version && !(n.docs && older(n.version, n.docs)) ? n : null), () => null)

  // The changelog: Hemo-chan stands by the heading in the newest release's sweater, and on the
  // popup's host the switch turns the popup on and off. The changelog shows the newest release
  // already, so the popup doesn't.
  if ($('.changes-page')) {
    const pref = home && $('#news-pref')
    if (pref) {
      const note = $('.news-pref-note')
      pref.closest('.news-pref').hidden = false
      pref.checked = get(OFF) !== '1'
      pref.addEventListener('change', () => {
        set(OFF, pref.checked ? null : '1')
        note.textContent = pref.checked ? 'The next release will show when you open the docs.' : "New releases won't show."
      })
    }
    // window.BloodHemo comes from a module script, which has run by DOMContentLoaded.
    const loaded = new Promise((ok) => (document.readyState === 'loading' ? addEventListener('DOMContentLoaded', ok) : ok()))
    Promise.all([latest, loaded]).then(([n]) => {
      const h1 = $('.changes-page h1')
      if (!n || !h1) return
      const mark = $('.brand-hemo img')?.getAttribute('src')
      const slot = document.createElement('div')
      slot.className = 'news-hemo changes-hemo'; slot.title = 'Hemo-chan'; slot.setAttribute('aria-hidden', 'true')
      if (mark) slot.innerHTML = `<img src="${esc(mark)}" alt="" width="96" height="96">`
      h1.before(slot)
      window.BloodHemo?.(slot).then((h) => h.wear?.(sweater(() => n.version)), () => {})
    })
    return
  }

  // A busy reader isn't interrupted.
  if (!home || get(OFF) === '1') return
  const busy = () => document.activeElement?.closest?.('input, textarea, select, [contenteditable]') ||
    [...document.querySelectorAll('[aria-modal="true"]')].some((d) => !root?.contains(d) && d.getClientRects().length)

  // A private tab starts with empty storage and throws it away when it closes. With Private Browsing
  // on, Safari on a phone opens every link in a new private tab. The popup would show on every visit
  // there, and "Don't show new releases" wouldn't last. WebKit gives a private tab a storage quota of
  // exactly 1000 MB. A normal tab gets a share of the disk, 41 GB in the iPhone simulator. Where the
  // quota is 1000 MB or less, the popup doesn't show.
  const kept = navigator.storage?.estimate?.().then((e) => !(e.quota <= 1000 * 2 ** 20), () => true) ?? true

  let root, panel, hemo, back, news, asleep = []
  Promise.all([latest, kept]).then(([n, keeps]) => {
    if (!n || !keeps || n.version === get(SEEN)) return
    news = n
    // After the page has settled, so the drop lands on a still page. Another tab may have shown it meanwhile.
    setTimeout(() => (window.requestIdleCallback || setTimeout)(() => { if (!busy() && news.version !== get(SEEN)) open() }), 600)
  })

  function build() {
    const mark = $('.brand-hemo img')?.getAttribute('src')
    const behind = news.docs && older(news.docs, news.version) ? `<p class="news-docs">These docs still match Blood ${esc(news.docs)}.</p>` : ''
    root = document.createElement('div')
    root.className = 'news'; root.hidden = true
    root.innerHTML = `<div class="news-panel" role="dialog" aria-modal="true" tabindex="-1" aria-labelledby="news-title" aria-describedby="news-sub">
      <span class="news-splash" aria-hidden="true"></span>
      <div class="news-head">
        <div class="news-hemo" aria-hidden="true" title="Hemo-chan">${mark ? `<img src="${esc(mark)}" alt="" width="84" height="84">` : ''}<span class="news-puff">${'<i></i>'.repeat(7)}</span></div>
        <div class="news-titles">
          <p class="news-eyebrow">New release · ${esc(news.date)} · <a class="news-gh" href="https://github.com/anomalyco/blood/releases/tag/v${esc(news.version)}" target="_blank" rel="noopener">GitHub<span aria-hidden="true"> ↗</span><span class="sr-only"> (opens in a new tab)</span></a></p>
          <h2 id="news-title">Blood ${esc(news.version)} is out</h2>
          ${news.title ? `<p id="news-sub">${esc(news.title)}</p>` : ''}
        </div>
        <button type="button" class="news-close" aria-label="Close"><svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M3.5 3.5l9 9M12.5 3.5l-9 9" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></button>
      </div>
      <div class="news-body">${news.summary || ''}${behind}</div>
      <div class="news-foot">
        <a class="news-go" href="${esc(new URL(news.url, docs).href)}">Read the changelog</a>
        <button type="button" class="news-off">Don't show new releases</button>
      </div>
      <p class="news-fine">The changelog has a switch to turn this back on.</p>
    </div>
    <span class="news-drop" aria-hidden="true"></span>`
    body.append(root)
    panel = $('.news-panel', root)
    // The summary's links are relative to the docs' home, and this page can be a folder down.
    for (const a of root.querySelectorAll('.news-body a[href]')) a.href = new URL(a.getAttribute('href'), docs).href
    if (!news.title) panel.setAttribute('aria-describedby', 'news-title')
    $('.news-close', root).addEventListener('click', () => close())
    $('.news-off', root).addEventListener('click', () => { set(OFF, '1'); close() })
    root.addEventListener('click', (e) => { if (e.target === root) close() })
    // Each item's first sentence is its headline, and the rest goes under it in smaller type.
    for (const li of root.querySelectorAll('.news-body li')) {
      for (const n of li.childNodes) {
        const at = n.nodeType === 3 ? n.textContent.search(/\.\s/) : -1
        if (at < 0) continue
        const more = document.createElement('span')
        more.className = 'news-more'
        more.append(n.textContent.slice(at + 2))
        while (n.nextSibling) more.append(n.nextSibling)
        n.textContent = n.textContent.slice(0, at + 1)
        if (more.textContent.trim()) li.append(more)
        break
      }
    }
    wearing = still.matches ? news.version : get(SEEN) || ''
    window.BloodHemo?.($('.news-hemo', root)).then((h) => { hemo = h; h.wear?.(sweater(() => wearing)) }, () => {})
  }

  // Hemo-chan wears a sweater with the release's number on it. She arrives in the one from the
  // release the reader saw last, if any, and changes into the new one in a puff of smoke when the
  // card lands. hemo.js paints it on her arms and body, inside her outline and under her face.
  let wearing = ''
  // A dark red knit sweater: a ribbed collar and cuffs, a faint stitch pattern, and the number in
  // cream with a dark edge.
  // sweater(now) returns what hemo.js's wear() takes, with the number now() returns, or nothing while
  // it returns ''.
  function sweater(now) { return (c, part) => {
    const v = now()
    if (!v) return
    const deep = '#5e0f1b'
    const ribs = (x0, x1, y0, y1, step, w) => {
      c.strokeStyle = '#7a1626'; c.lineWidth = w; c.beginPath()
      for (let x = x0; x <= x1; x += step) { c.moveTo(x, y0); c.lineTo(x, y1) }
      c.stroke()
    }
    if (part < 2) { c.fillStyle = '#8a1a2a'; c.fillRect(-12, -6, 24, 15); c.fillStyle = deep; c.fillRect(-12, 5, 24, 4.5); ribs(-11, 11, 5, 9.5, 1.6, .55); return }
    // Her arms join her sides at about y 51 to 62, so the sweater covers her shoulders there and
    // her arms come out through its sleeves. Its neckline runs down beside her cheeks, which span
    // about y 57 to 65 from x 23 to 34 and 66 to 77, and scoops under her mouth.
    const neck = () => {
      c.beginPath(); c.moveTo(-5, 44); c.bezierCurveTo(16, 44, 20, 56, 23, 67.2)
      c.quadraticCurveTo(50, 72, 77, 67.2); c.bezierCurveTo(80, 56, 84, 44, 105, 44)
    }
    const shade = c.createLinearGradient(0, 62, 0, 88)
    shade.addColorStop(0, '#a02334'); shade.addColorStop(1, '#741424')
    neck(); c.lineTo(105, 110); c.lineTo(-5, 110); c.closePath(); c.fillStyle = shade; c.fill()
    // Rows of small V stitches.
    c.save(); c.clip()
    c.strokeStyle = 'rgba(255, 190, 190, .1)'; c.lineWidth = .7; c.beginPath()
    for (let y = 44.4, row = 0; y < 92; y += 3.2, row++) for (let x = (row % 2) * 1.6; x < 100; x += 3.2) { c.moveTo(x, y); c.lineTo(x + .8, y + 1.2); c.lineTo(x + 1.6, y) }
    c.stroke()
    // The ribbed collar: a band along the neckline, ribbed across its width by dashes.
    neck(); c.strokeStyle = deep; c.lineWidth = 10; c.stroke()
    neck(); c.strokeStyle = '#7a1626'; c.lineWidth = 9.4; c.lineCap = 'butt'; c.setLineDash([.7, 1.5]); c.stroke()
    c.restore()
    c.font = '800 12.5px ui-rounded, system-ui, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'
    // A long number is squeezed to fit across her front.
    c.translate(50, 79); c.scale(Math.min(1, 40 / c.measureText(v).width), 1)
    c.lineWidth = 2; c.strokeStyle = deep; c.lineJoin = 'round'; c.strokeText(v, 0, 0)
    c.fillStyle = '#fff3e6'; c.fillText(v, 0, 0)
  } }
  function change(at) {
    const puffs = [...root.querySelectorAll('.news-puff i')]
    puffs.forEach((p, i) => {
      const a = (i / puffs.length) * Math.PI * 2, r = 15 + (i % 2) * 6
      p.animate([
        { opacity: 0, transform: 'translate(-50%, -50%) scale(.2)' },
        { opacity: 1, transform: `translate(calc(-50% + ${Math.cos(a) * r * .6}px), calc(-50% + ${Math.sin(a) * r * .6}px)) scale(1)`, offset: .35 },
        { opacity: 0, transform: `translate(calc(-50% + ${Math.cos(a) * r}px), calc(-50% + ${Math.sin(a) * r - 6}px)) scale(1.25)` },
      ], { duration: 820, delay: at + i * 18, easing: 'cubic-bezier(.2, .7, .3, 1)', fill: 'backwards' })
    })
    setTimeout(() => { wearing = news.version; hemo?.tap() }, at + 260)
  }

  function open() {
    build()
    set(SEEN, news.version)
    back = document.activeElement
    root.hidden = false
    document.documentElement.classList.add('news-on')
    // The page behind can't be reached while the popup is open, by Tab or by a screen reader.
    asleep = [...body.children].filter((el) => el !== root && !el.inert)
    for (const el of asleep) el.inert = true
    panel.focus({ preventScroll: true })
    if (still.matches) { panel.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 160 }); return }
    drop()
  }

  // A drop falls onto the top of the card, and the card spreads out from where it lands, like a
  // drop on paper. Hemo-chan flinches when it hits, and the list comes in line by line.
  function drop() {
    const box = panel.getBoundingClientRect(), bead = $('.news-drop', root), splash = $('.news-splash', root)
    const x = box.left + box.width / 2, y = box.top
    bead.style.left = `${x}px`
    const FALL = 420, SPREAD = 620, land = FALL / (FALL + SPREAD)
    bead.animate([
      { opacity: 1, transform: 'translate(-50%, -40px) scale(.8, 1.1)', easing: 'cubic-bezier(.5, 0, 1, .6)' },
      { opacity: 1, transform: `translate(-50%, ${y - 16}px) scale(.8, 1.25)`, offset: .9 },
      { opacity: 0, transform: `translate(-50%, ${y - 6}px) scale(1.7, .35)` },
    ], { duration: FALL, fill: 'both' })
    root.animate([{ backgroundColor: 'transparent' }, {}], { duration: FALL + 200, easing: 'ease-out' })
    panel.animate([
      { clipPath: 'circle(0 at 50% 0)' },
      { clipPath: 'circle(0 at 50% 0)', offset: land, easing: 'cubic-bezier(.25, .8, .3, 1)' },
      { clipPath: 'circle(150% at 50% 0)' },
    ], { duration: FALL + SPREAD })
    // The card gives a little under the drop and springs back.
    panel.animate([
      { transform: 'none', offset: land, easing: 'cubic-bezier(.3, 0, .2, 1)' },
      { transform: 'translateY(5px) scale(.985)', offset: land + .12, easing: 'cubic-bezier(.3, 1.6, .5, 1)' },
      { transform: 'none' },
    ], { duration: FALL + SPREAD })
    splash.animate([
      { opacity: 0, transform: 'translate(-50%, -50%) scale(0)' },
      { opacity: .9, transform: 'translate(-50%, -50%) scale(.2)', offset: .01 },
      { opacity: 0, transform: 'translate(-50%, -50%) scale(1)' },
    ], { duration: 900, delay: FALL - 10, easing: 'cubic-bezier(.2, .7, .3, 1)', fill: 'backwards' })
    const lines = [...root.querySelectorAll('.news-titles > *, .news-body > * > li, .news-body > p, .news-foot, .news-fine')]
    lines.forEach((el, i) => el.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }],
      { duration: 360, delay: FALL + 120 + i * 55, easing: 'cubic-bezier(.2, .8, .3, 1)', fill: 'backwards' }))
    change(FALL + 300)
  }

  function close() {
    if (!root || root.hidden) return
    root.hidden = true
    document.documentElement.classList.remove('news-on')
    for (const el of asleep) el.inert = false
    asleep = []
    if (back?.isConnected && back !== body) back.focus({ preventScroll: true })
  }

  // While the popup is open it takes every key first, so the page's own shortcuts wait.
  addEventListener('keydown', (e) => {
    if (!root || root.hidden) return
    e.stopPropagation()
    if (e.key === 'Escape') { e.preventDefault(); close(); return }
    if (e.key !== 'Tab') return
    const f = [...panel.querySelectorAll('a[href], button')], first = f[0], last = f.at(-1)
    if (!panel.contains(document.activeElement) || document.activeElement === panel) { e.preventDefault(); (e.shiftKey ? last : first).focus() }
    else if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus() }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
  }, true)

  function style() {
  const css = document.createElement('style')
  css.textContent = `
.news { position: fixed; inset: 0; z-index: 60; display: flex; align-items: center; justify-content: center; padding: 16px; background: rgba(6, 2, 3, .62); }
[data-theme="light"] .news { background: rgba(40, 20, 15, .38); }
.news[hidden] { display: none; }
.news-on { overflow: hidden; }
.news-panel { position: relative; width: min(560px, 100%); max-height: calc(100dvh - 32px); display: flex; flex-direction: column; background: var(--panel); color: var(--ink); border: 1px solid var(--line-2); border-radius: 14px; box-shadow: var(--shadow); overflow: hidden; overscroll-behavior: contain; }
.news-splash { position: absolute; left: 50%; top: 0; width: 260%; aspect-ratio: 1; border-radius: 50%; background: radial-gradient(closest-side, color-mix(in srgb, var(--red) 34%, transparent), color-mix(in srgb, var(--red) 10%, transparent) 60%, transparent); pointer-events: none; opacity: 0; }
.news-drop { position: fixed; top: 0; left: 50%; width: 16px; height: 22px; background: var(--red); border-radius: 50% 50% 50% 50% / 38% 38% 62% 62%; box-shadow: inset 2px 2px 0 rgba(255, 255, 255, .4); opacity: 0; pointer-events: none; z-index: 1; }
.news-head { position: relative; display: flex; align-items: center; gap: 12px; padding: 20px 18px 12px 18px; }
.news-hemo { position: relative; flex: none; width: 84px; height: 84px; margin: -12px -4px -12px -10px; }
.news-hemo :is(img, canvas) { position: absolute; inset: 0; width: 100%; height: 100%; display: block; }
.news-puff { position: absolute; z-index: 2; left: 50%; top: 72%; }
.news-puff i { position: absolute; left: 0; top: 0; width: 18px; height: 18px; border-radius: 50%; background: color-mix(in srgb, var(--ink) 78%, var(--panel)); opacity: 0; }
.news-puff i:nth-child(even) { width: 13px; height: 13px; }
.news-hemo:has(canvas) img { visibility: hidden; }
.news-titles { flex: 1; min-width: 0; }
.news-eyebrow { margin: 0 0 3px; font: 600 11px/1.4 var(--mono); letter-spacing: .12em; text-transform: uppercase; color: var(--red-ink); }
.news-head h2 { margin: 0; font: 500 clamp(22px, 5vw, 27px)/1.1 var(--cond); letter-spacing: .04em; text-transform: uppercase; color: var(--ink); }
.news-gh { color: inherit; text-decoration: none; }
.news-gh:hover { text-decoration: underline; text-underline-offset: 3px; }
#news-sub { margin: 4px 0 0; font-size: 14px; color: var(--ink-2); }
.news-close { flex: none; align-self: flex-start; display: grid; place-items: center; width: 34px; height: 34px; border: 1px solid var(--line-2); border-radius: 8px; background: transparent; color: var(--ink-2); cursor: pointer; }
.news-close:hover { color: var(--ink); background: var(--panel-2); }
.news-body { position: relative; overflow-y: auto; padding: 4px 22px 6px 18px; font-size: 14.5px; line-height: 1.55; }
.news-body ul { list-style: none; margin: 0; padding: 0; display: grid; gap: 6px; counter-reset: news; }
.news-body li { position: relative; margin: 0; padding: 10px 12px 10px 44px; border-radius: 10px; background: var(--panel-2); counter-increment: news; font-weight: 500; color: var(--ink); line-height: 1.45; }
.news-body li::before { content: counter(news); position: absolute; left: 12px; top: 10px; display: grid; place-items: center; width: 21px; height: 21px; border-radius: 50%; background: var(--red-soft); color: var(--red-ink); font: 600 11px/1 var(--mono); }
.news-more { display: block; margin-top: 4px; font-weight: 400; font-size: 13px; line-height: 1.5; color: var(--ink-2); }
.news-body a { color: inherit; text-decoration: none; }
.news-body a:hover { text-decoration: underline; text-underline-offset: 3px; }
.news-body code { font-size: .9em; padding: 1px 5px; border-radius: 5px; background: color-mix(in srgb, var(--ink) 8%, transparent); }
.news-docs { margin: 6px 0 0; font-size: 13px; color: var(--ink-3); }
.news-foot { position: relative; display: flex; flex-wrap: wrap; align-items: center; gap: 8px; padding: 14px 18px 4px; }
.news-foot :is(a, button) { display: inline-flex; align-items: center; min-height: 38px; padding: 0 14px; border-radius: 8px; font: 500 14px/1 var(--sans); text-decoration: none; cursor: pointer; }
.news-go { background: var(--red); color: #fff; border: 1px solid transparent; }
.news-go:hover { background: color-mix(in srgb, var(--red) 86%, #000); }
.news-foot .news-off { margin-left: auto; padding: 0 6px; background: none; border: 0; color: var(--ink-2); }
.news-foot .news-off:hover { color: var(--ink); text-decoration: underline; text-underline-offset: 3px; }
.news-fine { position: relative; margin: 0; padding: 2px 18px 16px; text-align: right; font-size: 12px; color: var(--ink-3); }
.news :focus-visible { outline: 2px solid var(--ink); outline-offset: 2px; }
.news .news-panel:focus { outline: none; }
@media (max-width: 760px) {
  .news { align-items: flex-end; padding: 0; }
  .news-panel { width: 100%; max-height: 88dvh; border-radius: 16px 16px 0 0; border-bottom: 0; padding-bottom: env(safe-area-inset-bottom); }
  .news-hemo { width: 64px; height: 64px; margin: -8px -4px -8px -6px; }
  .news-foot { padding-top: 12px; }
  .news-foot :is(a, button) { flex: 1 1 auto; justify-content: center; min-height: 44px; }
  .news-body { padding: 4px 14px 6px; }
  .news-body li { padding: 9px 10px 9px 40px; }
  .news-body li::before { left: 10px; top: 9px; }
  .news-foot .news-off { flex-basis: 100%; margin: 0; }
  .news-fine { text-align: center; }
  .changes-hemo { width: 72px; height: 72px; margin: -4px -6px 0 8px; }
}
.changes-hemo { float: right; width: 96px; height: 96px; margin: -6px -8px 0 12px; }
.news-pref { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 14px; margin: -4px 0 18px; font-size: 14px; color: var(--ink-2); }
.news-pref[hidden] { display: none; }
.news-pref label { display: inline-flex; align-items: center; gap: 10px; cursor: pointer; }
.news-pref input { appearance: none; position: relative; flex: none; width: 36px; height: 20px; margin: 0; border-radius: 999px; background: var(--line-2); cursor: pointer; transition: background .15s; }
.news-pref input::after { content: ""; position: absolute; top: 2px; left: 2px; width: 16px; height: 16px; border-radius: 50%; background: var(--panel); box-shadow: 0 1px 2px rgba(0, 0, 0, .3); transition: transform .15s; }
.news-pref input:checked { background: var(--red); }
.news-pref input:checked::after { transform: translateX(16px); }
.news-pref input:focus-visible { outline: 2px solid var(--ink); outline-offset: 2px; }
.news-pref-note { font-size: 13px; color: var(--ink-3); }
@media (prefers-reduced-motion: reduce) { .news-pref input, .news-pref input::after { transition: none; } }
`
  document.head.append(css)
  }
})()

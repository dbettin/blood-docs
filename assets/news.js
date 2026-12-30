// The popup about a new Blood release, on every docs page. Once per release it shows the summary
// in whats-new.json, which the build writes from the releases page and data/releases.json.
// Closing it marks the release as seen. "Don't show new releases" turns it off for good, until the
// switch on the changelog turns it back on. Both are kept in localStorage. While it's open the
// page behind is inert, Tab stays inside, Escape closes it and focus goes back where it was. With
// reduced motion it fades in instead of dropping. The styles are at the end.
(() => {
  const SEEN = 'news-seen', OFF = 'news-off'
  const get = (k) => { try { return localStorage.getItem(k) } catch { return null } }
  const set = (k, v) => { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v) } catch {} }
  const $ = (s, el = document) => el.querySelector(s)
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
  const still = matchMedia('(prefers-reduced-motion: reduce)')
  const body = document.body
  const docs = new URL('.', new URL($('a.brand')?.getAttribute('href') || '/', location.href))

  style()

  // The changelog's switch.
  const pref = $('#news-pref')
  if (pref) {
    const note = $('.news-pref-note')
    pref.closest('.news-pref').hidden = false
    pref.checked = get(OFF) !== '1'
    pref.addEventListener('change', () => {
      set(OFF, pref.checked ? null : '1')
      note.textContent = pref.checked ? 'The next release will show when you open the docs.' : 'New releases won't show.'
    })
  }

  // The changelog already shows the newest release, and a busy reader isn't interrupted.
  if (get(OFF) === '1' || pref) return
  const busy = () => document.activeElement?.closest?.('input, textarea, select, [contenteditable]') ||
    [...document.querySelectorAll('[aria-modal="true"]')].some((d) => !root?.contains(d) && d.getClientRects().length)

  let root, panel, hemo, back, news, asleep = []
  fetch(new URL('whats-new.json', docs), { cache: 'no-cache' })
    .then((r) => (r.ok ? r.json() : null))
    .then((n) => {
      if (!n?.version || n.version === get(SEEN)) return
      news = n
      // After the page has settled, so the drop lands on a still page.
      setTimeout(() => (window.requestIdleCallback || setTimeout)(() => { if (!busy()) open() }), 600)
    }, () => {})

  function build() {
    const mark = $('.brand-hemo img')?.getAttribute('src')
    const older = (a, b) => { const x = a.split('.').map(Number), y = b.split('.').map(Number); for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return (x[i] || 0) < (y[i] || 0); return false }
    const behind = news.docs && older(news.docs, news.version) ? `<p class="news-docs">These docs still match Blood ${esc(news.docs)}.</p>` : ''
    root = document.createElement('div')
    root.className = 'news'; root.hidden = true
    root.innerHTML = `<div class="news-panel" role="dialog" aria-modal="true" tabindex="-1" aria-labelledby="news-title" aria-describedby="news-sub">
      <span class="news-splash" aria-hidden="true"></span>
      <div class="news-head">
        <div class="news-hemo" aria-hidden="true" title="Hemo-chan">${mark ? `<img src="${esc(mark)}" alt="" width="64" height="64">` : ''}</div>
        <div class="news-titles">
          <p class="news-eyebrow">New release · ${esc(news.date)}</p>
          <h2 id="news-title">Blood ${esc(news.version)} is out</h2>
          ${news.title ? `<p id="news-sub">${esc(news.title)}</p>` : ''}
        </div>
        <button type="button" class="news-close" aria-label="Close"><svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M3.5 3.5l9 9M12.5 3.5l-9 9" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></button>
      </div>
      <div class="news-body">${news.summary || ''}${behind}</div>
      <div class="news-foot">
        <a class="news-go" href="${esc(new URL(news.url, docs).href)}">Read the changelog</a>
        <button type="button" class="news-ok">Close</button>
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
    $('.news-ok', root).addEventListener('click', () => close())
    $('.news-off', root).addEventListener('click', () => { set(OFF, '1'); close() })
    $('.news-go', root).addEventListener('click', () => set(SEEN, news.version))
    root.addEventListener('click', (e) => { if (e.target === root) close() })
    window.BloodHemo?.($('.news-hemo', root)).then((h) => { hemo = h }, () => {})
  }

  function open() {
    build()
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
    setTimeout(() => hemo?.tap(), FALL)
  }

  function close() {
    if (!root || root.hidden) return
    set(SEEN, news.version)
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
.news-hemo { position: relative; flex: none; width: 64px; height: 64px; margin: -6px -2px -6px -6px; }
.news-hemo :is(img, canvas) { position: absolute; inset: 0; width: 100%; height: 100%; display: block; }
.news-hemo:has(canvas) img { visibility: hidden; }
.news-titles { flex: 1; min-width: 0; }
.news-eyebrow { margin: 0 0 3px; font: 600 11px/1.4 var(--mono); letter-spacing: .12em; text-transform: uppercase; color: var(--red-ink); }
.news-head h2 { margin: 0; font: 500 clamp(22px, 5vw, 27px)/1.1 var(--cond); letter-spacing: .04em; text-transform: uppercase; color: var(--ink); }
#news-sub { margin: 4px 0 0; font-size: 14px; color: var(--ink-2); }
.news-close { flex: none; align-self: flex-start; display: grid; place-items: center; width: 34px; height: 34px; border: 1px solid var(--line-2); border-radius: 8px; background: transparent; color: var(--ink-2); cursor: pointer; }
.news-close:hover { color: var(--ink); background: var(--panel-2); }
.news-body { position: relative; overflow-y: auto; padding: 4px 22px 6px 18px; font-size: 14.5px; line-height: 1.55; }
.news-body ul { margin: 0; padding: 0 0 0 18px; }
.news-body li { margin: 0 0 8px; }
.news-body li::marker { color: var(--red-ink); }
.news-body a { color: inherit; text-decoration: underline; text-decoration-color: var(--line-2); text-underline-offset: 2px; }
.news-body a:hover { text-decoration-color: currentColor; }
.news-body code { font-size: .92em; padding: 1px 4px; border-radius: 4px; background: var(--panel-2); }
.news-body a code { background: none; padding: 0; }
.news-docs { margin: 6px 0 0; font-size: 13px; color: var(--ink-3); }
.news-foot { position: relative; display: flex; flex-wrap: wrap; align-items: center; gap: 8px; padding: 14px 18px 4px; }
.news-foot :is(a, button) { display: inline-flex; align-items: center; min-height: 38px; padding: 0 14px; border-radius: 8px; font: 500 14px/1 var(--sans); text-decoration: none; cursor: pointer; }
.news-go { background: var(--red); color: #fff; border: 1px solid transparent; }
.news-go:hover { background: color-mix(in srgb, var(--red) 86%, #000); }
.news-ok { background: var(--panel-2); color: var(--ink); border: 1px solid var(--line-2); }
.news-ok:hover { background: var(--line); }
.news-foot .news-off { margin-left: auto; padding: 0 6px; background: none; border: 0; color: var(--ink-2); }
.news-foot .news-off:hover { color: var(--ink); text-decoration: underline; text-underline-offset: 3px; }
.news-fine { position: relative; margin: 0; padding: 2px 18px 16px; text-align: right; font-size: 12px; color: var(--ink-3); }
.news :focus-visible { outline: 2px solid var(--ink); outline-offset: 2px; }
.news .news-panel:focus { outline: none; }
@media (max-width: 760px) {
  .news { align-items: flex-end; padding: 0; }
  .news-panel { width: 100%; max-height: 88dvh; border-radius: 16px 16px 0 0; border-bottom: 0; padding-bottom: env(safe-area-inset-bottom); }
  .news-hemo { width: 48px; height: 48px; margin: -4px -2px -4px -4px; }
  .news-foot { padding-top: 12px; }
  .news-foot :is(a, button) { flex: 1 1 auto; justify-content: center; min-height: 44px; }
  .news-foot .news-off { flex-basis: 100%; margin: 0; }
  .news-fine { text-align: center; }
}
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

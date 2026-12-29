// Keyboard shortcuts on every page: the docs, the package pages, the tour and the playground.
// `?` opens a dialog that lists them, with Hemo-chan, the blood drop character from Blood's
// website. No key acts while you type in a field or the editor, or while another dialog is open.
// The search keys, the tour's arrows and the editor's keys belong to site.js, pkgs.js, track.js,
// runner.js and play.js; this lists them and adds the rest. The styles are at the end.
(() => {
  const $ = (s, el = document) => el.querySelector(s)
  const still = matchMedia('(prefers-reduced-motion: reduce)')
  const mac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent)
  const mod = mac ? '⌘' : 'Ctrl'
  const body = document.body

  // Where things are. The docs' logo links to their home; the package pages sit under data-base.
  const home = new URL($('a.brand')?.getAttribute('href') || '/', location.href)
  const docs = new URL('.', home)
  const pkgs = body.classList.contains('pk') ? new URL(`${body.dataset.base || ''}/`, location.origin) : new URL('packages/', docs)
  const at = (p) => new URL(p, docs).href
  const tour = !!$('.tour') && !!$('#learn-src'), play = !!$('#play-src')
  const here = tour ? 'Tour' : play ? 'Playground' : body.classList.contains('pk') ? 'Packages' : 'Docs'

  const GO = [['h', 'Home', home.href], ['i', 'Introduction', at('introduction.html')], ['s', 'Standard library', at('std.html')],
    ['p', 'Packages', pkgs.href], ['t', 'Tour', at('tour/')], ['l', 'Playground', at('playground.html')], ['g', 'Glossary', at('glossary.html')], ['c', 'Changelog', at('changes.html')]]

  const theme = () => $('.theme-btn')?.click()
  const pager = (d) => {
    const el = tour ? $(d < 0 ? '#learn-prev' : '#learn-next') : $(d < 0 ? '.pager a.prev' : '.pager a.next')
    if (el && !el.disabled) el.click()
  }

  // A row is [keys, what, where it works or '', its action]. Each key is a string; a row with
  // `then` is a sequence. `id` is what keydown reports, to light the row when you press it.
  const k = (...keys) => keys
  const searchHere = !!$('.search')
  const GROUPS = [
    ['Everywhere', [
      [k('?'), 'Show or hide these shortcuts', '', '?'],
      [k('t'), 'Switch light or dark theme', '', 't', theme],
      [k('.'), 'View the source of this page', '', '.'],
      [k('['), tour ? 'Previous lesson' : 'Previous page', tour || $('.pager') ? '' : 'Docs pages and the tour', '['],
      [k(']'), tour ? 'Next lesson' : 'Next page', tour || $('.pager') ? '' : 'Docs pages and the tour', ']'],
      [k('esc'), 'Close a dialog, the search or a list', '', 'escape'],
    ]],
    ['Search', [
      [k('/'), 'Search', searchHere ? '' : 'Docs and package pages', '/'],
      [k(mod, 'K'), 'Search', searchHere ? '' : 'Docs and package pages', 'mod+k'],
      [k('↑', '↓'), 'Move through the results', '', 'arrowup|arrowdown'],
      [k('↵'), 'Open the result', '', 'enter'],
    ]],
    ['Go to', GO.map(([key, name, href]) => [['g', 'then', key], name, '', `g ${key}`, href])],
    ['Tour', [
      [k('←', '→'), 'Previous or next lesson', '', 'arrowleft|arrowright'],
      [k(mod, '↵'), 'Run the program', '', 'mod+enter'],
      [k('Tab'), 'Indent in the editor', '', 'tab'],
    ]],
    ['Playground', [
      [k(mod, '↵'), 'Run the program', '', 'mod+enter'],
      ...(play && !$('#play-save') ? [] : [[k(mod, 'S'), 'Save the program', '', 'mod+s']]),
      [k('Tab'), 'Indent in the editor', '', 'tab'],
      [k('↑', '↓'), 'Move through the examples list', '', 'arrowup|arrowdown'],
    ]],
  ]
  // The page you're on comes first after the shortcuts that work everywhere.
  const order = { Tour: ['Everywhere', 'Tour', 'Go to', 'Playground', 'Search'], Playground: ['Everywhere', 'Playground', 'Go to', 'Tour', 'Search'] }[here] || ['Everywhere', 'Search', 'Go to', 'Tour', 'Playground']
  GROUPS.sort((a, b) => order.indexOf(a[0]) - order.indexOf(b[0]))

  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
  const keysHtml = (keys) => keys.map((x) => (x === 'then' ? '<span class="keys-then">then</span>' : `<kbd>${esc(x)}</kbd>`)).join('')
  const label = (keys) => keys.map((x) => ({ '?': 'question mark', '/': 'slash', '[': 'left bracket', ']': 'right bracket', '↑': 'up', '↓': 'down', '←': 'left', '→': 'right', '↵': 'Return', '⌘': 'Command', esc: 'Escape' })[x] || x).join(' ')

  // Drops hang from the top of the dialog; with reduced motion they hang still. The first hangs
  // over Hemo-chan and lets no drop fall by itself: she catches the drops that come from it.
  const DRIPS = [[6, 7, 18, 4.2, 0, 'dry'], [17, 5, 12, 5.6, 1.9], [29, 9, 28, 3.8, .8], [44, 6, 15, 6.1, 3.2], [58, 8, 24, 4.7, 2.4], [71, 5, 13, 5.2, .3], [83, 10, 30, 4.4, 1.4], [94, 6, 14, 5.9, 3.8]]

  let root, panel, hemo, back, rows = []
  function build() {
    root = document.createElement('div')
    root.className = 'keys'; root.hidden = true
    const mark = $('.brand-hemo img')?.getAttribute('src')
    root.innerHTML = `<div class="keys-panel" role="dialog" aria-modal="true" tabindex="-1" aria-labelledby="keys-title" aria-describedby="keys-sub">
      <div class="keys-blood" aria-hidden="true">${DRIPS.map(([x, w, h, d, l, dry]) => `<i${dry ? ' class="dry"' : ''} style="--x:${x}%;--w:${w}px;--h:${h}px;--d:${d}s;--l:${l}s"></i>`).join('')}<b class="keys-catch"></b></div>
      <div class="keys-head">
        <div class="keys-hemo" aria-hidden="true" title="Hemo-chan">${mark ? `<img src="${esc(mark)}" alt="" width="76" height="76">` : ''}</div>
        <div class="keys-titles">
          <h2 id="keys-title">Keyboard shortcuts</h2>
          <p id="keys-sub">Press a key to find it here. <kbd>?</kbd> or <kbd>esc</kbd> closes this.</p>
        </div>
        <button type="button" class="keys-close" aria-label="Close keyboard shortcuts"><svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M3.5 3.5l9 9M12.5 3.5l-9 9" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></button>
      </div>
      <div class="keys-body">${GROUPS.map(([name, list]) => `<section class="keys-group${name === here ? ' here' : ''}" aria-labelledby="keys-g-${esc(name).replace(/\W/g, '')}">
        <h3 id="keys-g-${esc(name).replace(/\W/g, '')}">${esc(name)}${name === here ? ' <span class="keys-on">this page</span>' : ''}</h3>
        <ul>${list.map(([keys, what, where, id, act]) => {
          const inner = `<span class="keys-keys" aria-label="${esc(label(keys))}">${keysHtml(keys)}</span><span class="keys-what">${esc(what)}${where ? `<small>${esc(where)}</small>` : ''}</span>`
          const tag = typeof act === 'string' ? `<a class="keys-row" href="${esc(act)}" data-id="${esc(id)}">${inner}</a>` : act ? `<button type="button" class="keys-row" data-id="${esc(id)}">${inner}</button>` : `<span class="keys-row" data-id="${esc(id)}">${inner}</span>`
          return `<li>${tag}</li>`
        }).join('')}</ul></section>`).join('')}</div>
      <p class="keys-foot">Hemo-chan is a character from Blood's website. Keys don't act while you type in a field or the editor.</p>
    </div>`
    body.append(root)
    panel = $('.keys-panel', root)
    rows = [...root.querySelectorAll('.keys-row')]
    rows.forEach((r) => { if (r.tagName === 'BUTTON') r.addEventListener('click', () => { theme(); flash(r) }) })
    $('.keys-close', root).addEventListener('click', () => close())
    root.addEventListener('click', (e) => { if (e.target === root) close() })
    const slot = $('.keys-hemo', root)
    window.BloodHemo?.(slot).then((h) => { hemo = h }, () => {})
  }

  function open() {
    if (!root) build()
    back = document.activeElement
    root.hidden = false
    // The page behind can't be reached while the dialog is open, by Tab or by a screen reader.
    for (const el of body.children) if (el !== root) el.inert = true
    if (!still.matches) { void panel.offsetWidth; root.classList.add('opening') }
    $('.keys-close', root).focus()
    aimDrip(); catchLater(true)
  }
  function close() {
    if (!root || root.hidden) return
    stopCatch()
    root.hidden = true
    for (const el of body.children) el.inert = false
    root.classList.remove('opening')
    rows.forEach((r) => r.classList.remove('lit'))
    if (back?.isConnected) back.focus()
  }

  // Every so often a drop falls from the drip above Hemo-chan, and she looks up and catches it
  // in her mouth, like a snowflake on a tongue. Never with reduced motion, nor before she has
  // loaded. MOUTH is where her mouth is in her box. She opens it to 0.58: past 0.6 the rig sings.
  const MOUTH = [.5, .6], FALL = 2200, CAUGHT = .78
  let catchTimer = 0, steps = [], moves = []
  const catchLater = (first) => { clearTimeout(catchTimer); catchTimer = setTimeout(drop, (first ? 2500 : 9000) + Math.random() * 6000) }
  // Hangs the dry drip, and the drop that grows from it, right above her mouth.
  function aimDrip() {
    const slot = $('.keys-hemo', root), x = `${slot.offsetLeft + slot.offsetWidth * MOUTH[0]}px`
    $('.keys-blood i.dry', root).style.left = $('.keys-catch', root).style.left = x
  }
  function stopCatch() {
    clearTimeout(catchTimer); steps.forEach(clearTimeout); steps = []
    moves.forEach((m) => m.cancel()); moves = []
    hemo?.look(null); hemo?.mouth(0)
  }
  function drop() {
    catchLater()
    const slot = $('.keys-hemo', root), canvas = $('canvas', slot), bead = $('.keys-catch', root)
    if (still.matches || !hemo || document.hidden || !canvas) return
    aimDrip()
    // She stretches up about 3px to meet it, and it lands just inside her lips.
    const y = slot.offsetTop + slot.offsetHeight * MOUTH[1] - bead.offsetTop - bead.offsetHeight / 2 - 1
    // The drop swells at the drip's end, stretches, lets go and falls, and is gone in her mouth.
    // She looks up and stretches as it swells, opens her mouth before it lets go, and gulps.
    moves = [bead.animate([
      { opacity: 1, transform: 'translateY(8px) scale(.2)' },
      { opacity: 1, transform: 'translateY(9px) scale(.9, 1)', offset: .38 },
      { opacity: 1, transform: 'translateY(11px) scale(.8, 1.3)', offset: .5, easing: 'cubic-bezier(.5, 0, .9, .5)' },
      { opacity: 1, transform: `translateY(${y}px) scale(.85, 1.15)`, offset: CAUGHT },
      { opacity: 0, transform: `translateY(${y + 2}px) scale(.3)`, offset: CAUGHT + .02 },
      { opacity: 0, transform: `translateY(${y + 2}px) scale(.3)` },
    ], { duration: FALL }), canvas.animate([
      { transform: 'none' },
      { transform: 'translateY(-2px) scale(.97, 1.04)', offset: .3, easing: 'ease-in-out' },
      { transform: 'translateY(-2px) scale(.97, 1.04)', offset: CAUGHT },
      { transform: 'scale(1.05, .95)', offset: CAUGHT + .05 },
      { transform: 'none', offset: CAUGHT + .14 },
      { transform: 'none' },
    ], { duration: FALL })]
    // A barely open mouth keeps her own idle moves, like a hop, from starting during the catch.
    hemo.mouth(.01)
    const at = (t, f) => steps.push(setTimeout(f, t * FALL))
    at(.05, () => hemo.look({ x: 0, y: -3 * slot.offsetHeight }))
    at(.3, () => hemo.mouth(.58))
    at(CAUGHT, () => { hemo.mouth(0); hemo.look(null) })
  }

  // Lights the rows for a key you press while the dialog is open.
  let litTimer = 0
  function flash(...lit) {
    rows.forEach((r) => r.classList.toggle('lit', lit.includes(r)))
    if (!lit.length) return
    lit[0].scrollIntoView({ block: 'nearest', behavior: still.matches ? 'auto' : 'smooth' })
    hemo?.tap()
    clearTimeout(litTimer); litTimer = setTimeout(() => rows.forEach((r) => r.classList.remove('lit')), 1400)
  }
  const idOf = (e) => {
    const key = e.key === ' ' ? 'space' : e.key.toLowerCase()
    return ((e.metaKey || e.ctrlKey) && key.length === 1) || ((e.metaKey || e.ctrlKey) && key === 'enter') ? `mod+${key}` : key
  }
  let dialogG = false
  function onDialogKey(e) {
    // The dialog's keys stay in the dialog: the page behind doesn't scroll, search or turn a lesson.
    e.stopPropagation()
    if (e.key === 'Escape' || (e.key === '?' && !e.metaKey && !e.ctrlKey)) { e.preventDefault(); close(); return }
    if (e.key === 'Tab') {
      const f = [...panel.querySelectorAll('a[href], button')], first = f[0], last = f.at(-1)
      if (!panel.contains(document.activeElement) || document.activeElement === panel) { e.preventDefault(); (e.shiftKey ? last : first).focus() }
      else if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus() }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
      return
    }
    if (e.key === 'Enter' && document.activeElement?.closest('.keys-row')) return
    if (['Shift', 'Control', 'Meta', 'Alt'].includes(e.key)) return
    let id = idOf(e)
    if (dialogG) { id = `g ${id}`; dialogG = false } else if (id === 'g' && !e.metaKey && !e.ctrlKey) { dialogG = true; flash(...rows.filter((r) => r.dataset.id.startsWith('g '))); return }
    const lit = rows.filter((r) => r.dataset.id.split('|').includes(id))
    if (lit.length || /^mod\+[ks]$/.test(id) || id === '/' || id.startsWith('arrow') || id === 'space') e.preventDefault()
    if (id === 't') theme()
    flash(...lit)
  }

  // `g` waits a moment for the page to go to; a hint shows what it can be.
  let pending = 0, chord
  const chordHint = () => {
    if (!chord) {
      chord = document.createElement('div')
      chord.className = 'keys-chord'; chord.setAttribute('role', 'status')
      body.append(chord)
    }
    return chord
  }
  const endChord = () => { clearTimeout(pending); pending = 0; if (chord) chord.hidden = true }

  // While the dialog is open it takes every key first, wherever the focus is.
  addEventListener('keydown', (e) => { if (root && !root.hidden) onDialogKey(e) }, true)
  const typing = (el) => el?.closest?.('input, textarea, select, [contenteditable]:not([contenteditable="false"])')
  const otherDialog = () => [...document.querySelectorAll('[aria-modal="true"]')].some((d) => !root?.contains(d) && d.getClientRects().length)
  document.addEventListener('keydown', (e) => {
    if (e.defaultPrevented || e.isComposing || e.ctrlKey || e.metaKey || e.altKey) return
    if (typing(e.target) || typing(document.activeElement) || otherDialog()) { endChord(); return }
    if (pending) {
      if (e.key === 'Shift') return
      const go = GO.find(([key]) => key === e.key.toLowerCase())
      endChord()
      if (go) { e.preventDefault(); location.href = go[2] }
      return
    }
    if (e.key === '?') { e.preventDefault(); open(); return }
    if (e.shiftKey) return
    if (e.key === 'g') {
      e.preventDefault()
      const c = chordHint()
      c.innerHTML = `<kbd>g</kbd><span class="keys-then">then</span>${GO.map(([key, name]) => `<span class="keys-opt"><kbd>${key}</kbd> ${esc(name)}</span>`).join('')}`
      c.hidden = false
      pending = setTimeout(endChord, 2000)
    } else if (e.key === 't') { e.preventDefault(); theme() }
    else if (e.key === '.' && $('.src-btn')) { e.preventDefault(); $('.src-btn').click() }
    else if (e.key === '[' || e.key === ']') { e.preventDefault(); pager(e.key === '[' ? -1 : 1) }
  })

  // A small hint in the footer, which also opens the dialog on a phone.
  const foot = $('.site-foot .foot-about') || $('.tour-foot')
  if (foot) {
    const b = document.createElement('button')
    b.type = 'button'; b.className = 'keys-hint'
    b.innerHTML = '<kbd>?</kbd> Keyboard shortcuts'
    b.addEventListener('click', open)
    foot.append(b)
  }

  const css = document.createElement('style')
  css.textContent = `
.keys { position: fixed; inset: 0; z-index: 60; display: flex; align-items: center; justify-content: center; padding: 12px; background: rgba(6, 2, 3, .62); }
[data-theme="light"] .keys { background: rgba(40, 20, 15, .38); }
.keys-panel:focus { outline: none; }
.keys-panel { position: relative; width: min(760px, 100%); max-height: calc(100dvh - 24px); display: flex; flex-direction: column; background: var(--panel); color: var(--ink); border: 1px solid var(--line-2); border-radius: 12px; box-shadow: var(--shadow); overflow: hidden; overscroll-behavior: contain; }
.keys.opening .keys-panel { animation: keys-in .26s cubic-bezier(.2, .9, .3, 1.2); }
@keyframes keys-in { from { opacity: 0; transform: translateY(10px) scale(.97); } }
.keys-blood { position: absolute; inset: 0 0 auto; height: 7px; background: linear-gradient(var(--red), color-mix(in srgb, var(--red) 82%, #000)); pointer-events: none; z-index: 2; }
.keys-blood i { position: absolute; top: 4px; left: var(--x); width: var(--w); height: var(--h); margin-left: calc(var(--w) / -2); background: var(--red); border-radius: 0 0 999px 999px; transform-origin: top; animation: keys-ooze var(--d) ease-in-out var(--l) infinite; }
.keys-blood i::after { content: ""; position: absolute; left: 50%; top: calc(100% - var(--w) * .55); width: var(--w); height: calc(var(--w) * 1.2); margin-left: calc(var(--w) / -2); background: var(--red); border-radius: 50% 50% 50% 50% / 38% 38% 62% 62%; opacity: 0; animation: keys-fall var(--d) ease-in var(--l) infinite; }
.keys-blood i.dry::after { content: none; }
@keyframes keys-ooze { 0%, 100% { transform: scaleY(.55); } 55% { transform: scaleY(1); } 70% { transform: scaleY(.7); } }
.keys-catch { position: absolute; top: 3px; left: 0; width: 6px; height: 8px; margin-left: -3px; background: var(--red); border-radius: 50% 50% 50% 50% / 38% 38% 62% 62%; box-shadow: 0 0 0 1px color-mix(in srgb, var(--red) 45%, #000), inset 1px 1px 0 rgba(255, 255, 255, .45); opacity: 0; transform-origin: 50% 0; }
@keyframes keys-fall { 0%, 52% { opacity: 0; transform: translateY(0) scale(.6); } 56% { opacity: 1; transform: translateY(0) scale(1); } 82% { opacity: 1; transform: translateY(48px) scale(.9, 1.15); } 90%, 100% { opacity: 0; transform: translateY(62px) scale(1.4, .3); } }
.keys-head { display: flex; align-items: center; gap: 14px; padding: 26px 22px 14px; border-bottom: 1px solid var(--line); }
.keys-hemo { position: relative; flex: none; width: 76px; height: 76px; margin: -10px -4px -8px -8px; cursor: pointer; }
.keys-hemo :is(img, canvas) { position: absolute; inset: 0; width: 100%; height: 100%; display: block; transform-origin: 50% 85%; }
.keys-hemo:has(canvas) img { visibility: hidden; }
.keys-titles { flex: 1; min-width: 0; }
.keys-head h2 { margin: 0; font: 500 clamp(22px, 3.6vw, 26px)/1.15 var(--cond); letter-spacing: .04em; text-transform: uppercase; color: var(--ink); }
.keys-head p { margin: 5px 0 0; font-size: 14px; color: var(--ink-2); }
.keys kbd { display: inline-block; min-width: 1.9em; padding: 3px 6px; font: 600 12px/1 var(--mono); text-align: center; color: var(--ink); background: var(--panel-2); border: 1px solid var(--line-2); border-bottom-width: 2px; border-radius: 5px; }
.keys-head p kbd { min-width: 0; padding: 2px 5px; font-size: 11px; }
.keys-close { flex: none; align-self: flex-start; display: grid; place-items: center; width: 34px; height: 34px; border: 1px solid var(--line-2); border-radius: 8px; background: transparent; color: var(--ink-2); cursor: pointer; }
.keys-close:hover { color: var(--ink); background: var(--panel-2); }
.keys-body { overflow-y: auto; padding: 8px 22px 6px; columns: 2 300px; column-gap: 28px; }
.keys-group { break-inside: avoid; padding: 10px 0 4px; }
.keys-group h3 { display: flex; align-items: center; gap: 8px; margin: 0 0 6px; font: 600 11px/1.4 var(--mono); letter-spacing: .12em; text-transform: uppercase; color: var(--red-ink); }
.keys-on { padding: 1px 6px; border-radius: 999px; background: var(--red-soft); color: var(--ink); font: 500 10px/1.5 var(--sans); letter-spacing: .02em; text-transform: none; }
.keys-group ul { list-style: none; margin: 0; padding: 0; }
.keys-row { display: flex; align-items: center; gap: 12px; padding: 4px 8px; margin: 0 -8px; width: calc(100% + 16px); border: 0; border-radius: 7px; background: transparent; color: var(--ink); font: inherit; font-size: 14px; text-align: left; text-decoration: none !important; transition: background-color .25s; }
:is(a, button).keys-row { cursor: pointer; }
:is(a, button).keys-row:hover { background: var(--panel-2); }
.keys-keys { flex: none; display: flex; align-items: center; gap: 4px; min-width: 92px; }
.keys-what { flex: 1; min-width: 0; }
.keys-what small { display: block; font-size: 12px; color: var(--ink-2); }
.keys-then { font: 11px var(--sans); color: var(--ink-2); }
.keys-row.lit { background: var(--red-soft); transition: none; }
.keys-row.lit kbd { background: var(--red); border-color: color-mix(in srgb, var(--red) 70%, #000); color: #fff; }
.keys-row.lit kbd { animation: keys-beat .5s ease-out; }
@keyframes keys-beat { 30% { transform: scale(1.18); } 60% { transform: scale(.96); } }
.keys-foot { margin: 0; padding: 10px 22px 14px; border-top: 1px solid var(--line); font-size: 12px; color: var(--ink-2); }
.keys-chord { position: fixed; left: 50%; bottom: 18px; z-index: 55; transform: translateX(-50%); display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 6px 12px; max-width: calc(100vw - 24px); padding: 9px 14px; background: var(--panel); color: var(--ink); border: 1px solid var(--line-2); border-radius: 10px; box-shadow: var(--shadow); font-size: 13px; }
.keys-chord kbd { font: 600 11px/1 var(--mono); padding: 3px 6px; color: var(--ink); background: var(--panel-2); border: 1px solid var(--line-2); border-bottom-width: 2px; border-radius: 4px; }
.keys-chord > kbd { background: var(--red); border-color: color-mix(in srgb, var(--red) 70%, #000); color: #fff; }
.keys-opt { white-space: nowrap; color: var(--ink-2); }
.keys-hint { display: flex; width: fit-content; align-items: center; gap: 8px; margin-top: 12px; padding: 5px 10px 5px 6px; border: 1px solid var(--line-2); border-radius: 8px; background: transparent; color: var(--ink-2); font: 13px var(--sans); cursor: pointer; }
.keys-hint:hover { color: var(--ink); background: var(--panel-2); }
.keys-hint kbd { color: var(--ink); }
.tour-foot .keys-hint { display: inline-flex; margin: 0 0 0 auto; padding: 2px 8px 2px 4px; font-size: 12px; }
@media (max-width: 560px) {
  .keys { align-items: flex-end; padding: 0; }
  .keys-panel { max-height: 88dvh; border-radius: 14px 14px 0 0; border-bottom: 0; }
  .keys-head { padding: 36px 16px 12px; gap: 10px; }
  .keys-hemo { width: 60px; height: 60px; }
  .keys-body { padding: 4px 16px; }
  .keys-foot { padding: 10px 16px calc(14px + env(safe-area-inset-bottom)); }
}
@media (prefers-reduced-motion: reduce) {
  .keys.opening .keys-panel, .keys-blood i, .keys-blood i::after, .keys-row.lit kbd { animation: none !important; }
  .keys-blood i { transform: scaleY(.8); }
  .keys-catch { display: none; }
}
@media (forced-colors: active) { .keys-row.lit { outline: 2px solid Highlight; } }
`
  document.head.append(css)
})()

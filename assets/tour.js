// The tour: one lesson at a time, from data/tour-lessons.json (embedded by the build). It runs at
// /tour/ on the docs, and as the home page of the host names in docsmcp's $TOUR_HOSTS.
(() => {
  const R = window.BloodRunner
  const L = JSON.parse(document.getElementById('tour-data').textContent)
  const $ = (id) => document.getElementById(id)
  const { esc, inline } = R
  const two = (n) => String(n).padStart(2, '0')

  // On the docs' own host the docs are beside the tour. Anywhere else, links go to the address
  // the build wrote in, $DOCS_URL.
  const docs = location.pathname.startsWith('/tour/') ? '/' : document.querySelector('[data-docs]').dataset.docs.replace(/\/?$/, '/')
  // `testing#test-layers` is testing.html#test-layers.
  const href = (slug) => docs + slug.replace(/^([a-z0-9-]+)/, '$1.html')
  for (const a of document.querySelectorAll('a[data-doc]')) a.href = docs + a.dataset.doc

  $('tour-theme').addEventListener('click', () => {
    const root = document.documentElement, t = root.dataset.theme === 'dark' ? 'light' : 'dark'
    root.dataset.theme = t
    try { localStorage.setItem('theme', t) } catch {}
  })

  const lesson = $('learn-lesson'), code = $('learn-code'), out = $('learn-out'), status = $('learn-status')
  const runBtn = $('learn-run'), resetBtn = $('learn-reset'), prev = $('learn-prev'), next = $('learn-next')
  const pick = $('tour-pick'), menu = $('tour-menu')
  const ed = R.editor($('learn-src'), $('learn-hl'), go)
  const original = L.map((l) => l.code.join('\n'))
  // Edits last until the tab closes; reset code puts the lesson's program back.
  let saved = {}
  try { saved = JSON.parse(sessionStorage.getItem('tour-drafts') || '{}') } catch {}
  const drafts = L.map((l, i) => saved[l.id] ?? original[i])
  const keep = () => {
    const d = {}
    L.forEach((l, i) => { if (drafts[i] !== original[i]) d[l.id] = drafts[i] })
    try { sessionStorage.setItem('tour-drafts', JSON.stringify(d)) } catch {}
  }
  let done = new Set()
  try { done = new Set(JSON.parse(localStorage.getItem('learn-done') || '[]')) } catch {}

  let cur = 0, swap = 0, runId = 0, busy = false
  // #3, a lesson's id, or the page it covers, which the old written tour used as its anchors.
  const fromHash = () => {
    const h = decodeURIComponent(location.hash.slice(1)), n = parseInt(h, 10)
    return n >= 1 && n <= L.length ? n : Math.max(L.findIndex((l) => l.id === h), h ? L.findIndex((l) => l.doc === h) : 0, 0) + 1
  }
  const goto = (n) => { if (n >= 1 && n <= L.length && n !== cur) location.hash = String(n) }

  const track = window.TourTrack($('learn-track'), L.map((l) => l.title), 'Lesson', goto)
  const { mascot, hop, splash, still } = track
  const paintTrack = () => track.paint(cur, (i) => done.has(L[i].id))

  // The list of lessons, by part, with a filled drop for each one that ran.
  const parts = []
  L.forEach((l, i) => { const p = parts.at(-1); if (p?.name === l.part) p.items.push(i); else parts.push({ name: l.part, items: [i] }) })
  menu.innerHTML = `<div class="tm-panel" role="dialog" aria-modal="true" aria-labelledby="tm-title">
    <div class="tm-head"><h2 id="tm-title">Lessons</h2><span class="tm-count" id="tm-count"></span><button type="button" class="tm-close" aria-label="Close">×</button></div>
    <div class="tm-parts">${parts.map((p) => `<section><h3>${esc(p.name)}</h3><ol>${p.items.map((i) =>
      `<li><button type="button" data-n="${i + 1}"><span class="tm-num">${two(i + 1)}</span><span class="tm-title">${esc(L[i].title)}</span><i class="tm-drop"></i></button></li>`).join('')}</ol></section>`).join('')}</div>
  </div>`
  const items = [...menu.querySelectorAll('[data-n]')]
  const paintMenu = () => {
    items.forEach((b, i) => {
      const ran = done.has(L[i].id)
      b.classList.toggle('done', ran)
      b.setAttribute('aria-label', `${i + 1}. ${L[i].title}${ran ? ', ran' : ''}`)
      if (i + 1 === cur) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current')
    })
    $('tm-count').textContent = `${done.size} of ${L.length} run`
  }
  const openMenu = () => {
    paintMenu(); menu.hidden = false; pick.setAttribute('aria-expanded', 'true')
    const b = items[cur - 1]; b.scrollIntoView({ block: 'nearest' }); b.focus()
  }
  const closeMenu = (focus = true) => {
    if (menu.hidden) return
    menu.hidden = true; pick.setAttribute('aria-expanded', 'false')
    if (focus) pick.focus()
  }
  pick.addEventListener('click', () => (menu.hidden ? openMenu() : closeMenu()))
  menu.addEventListener('click', (e) => {
    const b = e.target.closest('[data-n]')
    if (b) { closeMenu(false); goto(+b.dataset.n); lesson.focus({ preventScroll: true }); return }
    if (e.target === menu || e.target.closest('.tm-close')) closeMenu()
  })
  menu.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { e.preventDefault(); closeMenu() }
    const at = items.indexOf(document.activeElement)
    if (at >= 0 && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) { e.preventDefault(); items[(at + (e.key === 'ArrowDown' ? 1 : items.length - 1)) % items.length].focus() }
    // Tab stays inside the list while it's open.
    if (e.key === 'Tab') {
      const f = [...menu.querySelectorAll('button')], first = f[0], last = f.at(-1)
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus() }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
    }
  })

  function render(n) {
    const l = L[n - 1]
    const links = [[l.docTitle, l.doc, true], ...(l.refs || [])]
    lesson.innerHTML = `<header class="tl-head"><div>
        <div class="tl-eyebrow"><span>Lesson ${two(n)}</span><span class="tl-part">${esc(l.part)}</span></div>
        <h1>${esc(l.title)}</h1>
      </div><span class="tl-big" aria-hidden="true">${two(n)}</span></header>
      ${l.text.map((p) => `<p>${inline(p, docs)}</p>`).join('')}
      <nav class="tl-more" aria-label="Read more"><h2>Read more</h2><ul>${links.map(([t, s, main]) =>
        `<li${main ? ' class="main"' : ''}><a href="${href(s)}">${esc(t)}<span aria-hidden="true">→</span></a></li>`).join('')}</ul></nav>`
    ;[...lesson.children].forEach((c, i) => c.style.setProperty('--i', i))
    lesson.scrollTop = 0
    ed.set(drafts[n - 1])
    resetBtn.disabled = drafts[n - 1] === original[n - 1]
    out.textContent = ''; out.className = 'play-out tour-out idle'; out.dataset.hint = 'Press Run to compile this program to WebAssembly and run it here.'
    status.textContent = ''
    prev.disabled = n === 1
    next.querySelector('span').textContent = n === L.length ? 'Playground' : 'Next'
    $('tp-num').textContent = two(n)
    $('tp-title').textContent = l.title
    document.title = `${l.title} · Tour · Blood docs`
  }

  // Shows lesson n, sliding in from the side we're travelling towards.
  function show(n) {
    if (n === cur) return
    const dir = cur === 0 ? 0 : Math.sign(n - cur), from = cur
    if (cur) { drafts[cur - 1] = ed.get(); keep() }
    cur = n
    runId++; busy = false; runBtn.disabled = false; typer.stop(); mood('')
    paintTrack()
    if (from) track.hopTo(Math.abs(n - from))
    const token = ++swap
    if (still.matches || !dir) { for (const el of [lesson, code]) el.classList.remove('in-l', 'in-r', 'out-l', 'out-r'); render(n); return }
    for (const el of [lesson, code]) { el.classList.remove('in-l', 'in-r'); el.classList.add(dir > 0 ? 'out-l' : 'out-r') }
    setTimeout(() => {
      if (token !== swap) return
      render(n)
      for (const el of [lesson, code]) {
        el.classList.remove('out-l', 'out-r')
        void el.offsetWidth
        el.classList.add(dir > 0 ? 'in-r' : 'in-l')
      }
    }, 140)
  }

  function mood(m) {
    mascot.classList.remove('busy', 'happy', 'sad')
    if (m) { void mascot.offsetWidth; mascot.classList.add(m) }
    if (m === 'happy' && !still.matches) {
      track.cheer()
      splash.innerHTML = Array.from({ length: 7 }, (_, i) => `<i style="--a:${-160 + i * 23}deg;--d:${15 + (i % 3) * 5}px"></i>`).join('')
      if (hop.animate) hop.animate([
        { transform: 'translateY(0) scale(1, 1)' }, { transform: 'translateY(0) scale(1.2, .8)', offset: .15 },
        { transform: 'translateY(-16px) scale(.9, 1.1)', offset: .4 }, { transform: 'translateY(0) scale(1.15, .85)', offset: .62 },
        { transform: 'translateY(-6px) scale(.97, 1.03)', offset: .8 }, { transform: 'translateY(0) scale(1, 1)' },
      ], { duration: 700, easing: 'ease-out' })
    }
  }

  // Types output in over a short time; with reduced motion it appears at once.
  const typer = (() => {
    let queue = '', raf = 0, rate = 2
    const tick = () => {
      const k = Math.max(rate, 1)
      out.textContent += queue.slice(0, k); queue = queue.slice(k)
      out.scrollTop = out.scrollHeight
      if (queue) raf = requestAnimationFrame(tick); else { raf = 0; out.classList.remove('typing'); typer.onIdle?.() }
    }
    return {
      push(s) {
        if (still.matches) { out.textContent += s; return }
        queue += s; rate = Math.ceil(queue.length / 40)
        if (!raf) { out.classList.add('typing'); raf = requestAnimationFrame(tick) }
      },
      idle: () => !raf,
      stop() { cancelAnimationFrame(raf); raf = 0; queue = ''; out.classList.remove('typing') },
    }
  })()
  const whenTyped = () => new Promise((r) => { if (typer.idle()) r(); else typer.onIdle = () => { typer.onIdle = null; r() } })

  async function go() {
    if (busy) return
    const id = ++runId, n = cur
    busy = true; runBtn.disabled = true
    drafts[n - 1] = ed.get(); keep()
    typer.stop(); out.textContent = ''; out.className = 'play-out tour-out'
    status.textContent = 'compiling…'; mood('busy')
    // On a phone the output is below the editor.
    if (matchMedia('(max-width: 1000px)').matches) out.closest('.play-pane').scrollIntoView({ block: 'center', behavior: still.matches ? 'auto' : 'smooth' })
    const b = await R.build(ed.get())
    if (id !== runId) return
    if (!b.ok) {
      out.className = 'play-out tour-out err'; out.textContent = b.text
      status.textContent = b.refused ? 'refused by the compiler' : 'failed'
      mood('sad'); busy = false; runBtn.disabled = false; return
    }
    const kb = (b.wasm.byteLength / 1024).toFixed(1)
    status.textContent = 'running…'
    const r = await R.run(b.wasm, (s) => { if (id === runId) typer.push(s) })
    if (id !== runId) return
    await whenTyped()
    if (id !== runId) return
    if (r.err) { out.textContent += (out.textContent ? '\n' : '') + r.err; out.classList.add('err') }
    if (!out.textContent) { out.classList.add('idle'); out.dataset.hint = 'The program printed nothing.' }
    status.textContent = `${r.code === 0 ? 'done' : `exited with ${r.code}`} · ${kb} KB wasm · ${Math.round(b.ms)} ms`
    if (r.code === 0) {
      mood('happy')
      done.add(L[n - 1].id)
      try { localStorage.setItem('learn-done', JSON.stringify([...done])) } catch {}
      paintTrack()
    } else mood('sad')
    busy = false; runBtn.disabled = false
  }

  runBtn.addEventListener('click', go)
  resetBtn.addEventListener('click', () => { drafts[cur - 1] = original[cur - 1]; keep(); const c = cur; cur = 0; show(c); $('learn-src').focus() })
  $('learn-src').addEventListener('input', () => { resetBtn.disabled = ed.get() === original[cur - 1] })
  prev.addEventListener('click', () => goto(cur - 1))
  next.addEventListener('click', () => { if (cur === L.length) location.href = href('playground'); else goto(cur + 1) })
  addEventListener('hashchange', () => show(fromHash()))
  addEventListener('pagehide', () => { if (cur) { drafts[cur - 1] = ed.get(); keep() } })
  track.steer($('learn-text'), (d) => goto(cur + d))

  show(fromHash())
})()

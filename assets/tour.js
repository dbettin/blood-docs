// The tour: one lesson at a time, from data/tour-lessons.json (embedded by the build). It runs at
// /tour/ on the docs, and as the home page of the host names in docsmcp's $TOUR_HOSTS.
(() => {
  const R = window.BloodRunner, S = window.BloodStage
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

  S.theme($('tour-theme'))

  const lesson = $('learn-lesson'), code = $('learn-code')
  const resetBtn = $('learn-reset'), prev = $('learn-prev'), next = $('learn-next')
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

  let cur = 0, swap = 0
  // #3, a lesson's id, or the page it covers, which the old written tour used as its anchors.
  const fromHash = () => {
    const h = decodeURIComponent(location.hash.slice(1)), n = parseInt(h, 10)
    return n >= 1 && n <= L.length ? n : Math.max(L.findIndex((l) => l.id === h), h ? L.findIndex((l) => l.doc === h) : 0, 0) + 1
  }
  const goto = (n) => { if (n >= 1 && n <= L.length && n !== cur) location.hash = String(n) }

  const track = window.TourTrack($('learn-track'), L.map((l) => l.title), 'Lesson', goto)
  const paintTrack = () => track.paint(cur, (i) => done.has(L[i].id))

  const { ed, stop, clear } = S.program({
    src: $('learn-src'), hl: $('learn-hl'), button: $('learn-run'), out: $('learn-out'), status: $('learn-status'), mood: track.mood,
    onStart: () => { drafts[cur - 1] = ed.get(); keep() },
    onDone: () => {
      done.add(L[cur - 1].id)
      try { localStorage.setItem('learn-done', JSON.stringify([...done])) } catch {}
      paintTrack()
    },
  })

  // The list of lessons, by part, with a filled drop for each one that ran.
  const parts = []
  L.forEach((l, i) => {
    if (parts.at(-1)?.name !== esc(l.part)) parts.push({ name: esc(l.part), items: [] })
    parts.at(-1).items.push(`<span class="tm-num">${two(i + 1)}</span><span class="tm-title">${esc(l.title)}</span><i class="tm-drop"></i>`)
  })
  S.menu($('tour-pick'), $('tour-menu'), 'Lessons', parts, (i) => { goto(i + 1); lesson.focus({ preventScroll: true }) }, (items) => {
    items.forEach((b, i) => {
      const ran = done.has(L[i].id)
      b.classList.toggle('done', ran)
      b.setAttribute('aria-label', `${i + 1}. ${L[i].title}${ran ? ', ran' : ''}`)
      if (i + 1 === cur) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current')
    })
    $('tm-count').textContent = `${done.size} of ${L.length} run`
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
        `<li${main ? ' class="main"' : ''}><a href="${href(s)}">${/^[a-z][\w.:-]*( [a-z][\w-]*)?$/.test(t) ? `<code>${esc(t)}</code>` : esc(t)}</a></li>`).join('')}</ul></nav>`
    ;[...lesson.children].forEach((c, i) => c.style.setProperty('--i', i))
    lesson.scrollTop = 0
    ed.set(drafts[n - 1])
    resetBtn.disabled = drafts[n - 1] === original[n - 1]
    clear('Press Run to compile this program to WebAssembly and run it here.')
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
    stop()
    paintTrack()
    if (from) track.hopTo(Math.abs(n - from))
    const token = ++swap
    if (S.still.matches || !dir) { for (const el of [lesson, code]) el.classList.remove('in-l', 'in-r', 'out-l', 'out-r'); render(n); return }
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

  resetBtn.addEventListener('click', () => { drafts[cur - 1] = original[cur - 1]; keep(); const c = cur; cur = 0; show(c); $('learn-src').focus() })
  $('learn-src').addEventListener('input', () => { resetBtn.disabled = ed.get() === original[cur - 1] })
  prev.addEventListener('click', () => goto(cur - 1))
  next.addEventListener('click', () => { if (cur === L.length) location.href = href('playground'); else goto(cur + 1) })
  addEventListener('hashchange', () => show(fromHash()))
  addEventListener('pagehide', () => { if (cur) { drafts[cur - 1] = ed.get(); keep() } })
  track.steer($('learn-text'), (d) => goto(cur + d))

  show(fromHash())
})()

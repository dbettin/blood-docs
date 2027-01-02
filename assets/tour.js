// The tour: one lesson at a time, from data/tour-lessons.json (embedded by the build). It runs at
// /tour/ on the docs, and as the home page of the host names in server's $TOUR_HOSTS.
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
  // A lesson's programs: its own `main.blood`, then its other examples, each a tab over the editor.
  const progs = L.map((l, i) => [{ file: 'main.blood', code: original[i] }, ...(l.examples || []).map((x) => ({ file: x.file, code: x.code.join('\n') }))])
  const keyOf = (i, t) => t ? `${L[i].id}/${progs[i][t].file}` : L[i].id
  // Edits last until the tab closes; reset code puts the program back.
  let drafts = {}
  try { drafts = JSON.parse(sessionStorage.getItem('tour-drafts') || '{}') } catch {}
  const draft = (i, t) => drafts[keyOf(i, t)] ?? progs[i][t].code
  // The lesson and tab whose program the editor holds, which lag `cur` while a lesson slides in.
  let shown = -1, tab = 0
  const keep = () => {
    if (shown >= 0) {
      const k = keyOf(shown, tab)
      if (ed.get() === progs[shown][tab].code) delete drafts[k]; else drafts[k] = ed.get()
    }
    try { sessionStorage.setItem('tour-drafts', JSON.stringify(drafts)) } catch {}
  }
  let done = new Set()
  try { done = new Set(JSON.parse(localStorage.getItem('learn-done') || '[]')) } catch {}
  // Exercise steps that passed, as `enums/1`, kept in this browser beside the lessons that ran.
  let passed = new Set()
  try { passed = new Set(JSON.parse(localStorage.getItem('tour-steps') || '[]')) } catch {}
  const steps = (i) => L[i].exercise || []
  const stepDone = (i, k) => passed.has(`${L[i].id}/${k + 1}`)
  const solved = (i) => steps(i).length > 0 && steps(i).every((_, k) => stepDone(i, k))
  const exerciseCount = L.filter((l) => l.exercise).length
  // The rest of what badges need, kept beside them: the refusal codes seen, whether a program
  // trapped, whether a refused lesson was then made to run, and the badges already announced.
  let more = {}
  try { more = JSON.parse(localStorage.getItem('tour-progress') || '{}') } catch {}
  const progress = { codes: new Set(more.codes || []), trapped: !!more.trapped, fixed: !!more.fixed, told: new Set(more.told || []) }
  const save = () => { try { localStorage.setItem('tour-progress', JSON.stringify({ codes: [...progress.codes], trapped: progress.trapped, fixed: progress.fixed, told: [...progress.told] })) } catch {} }
  // A step's answer is the lesson's program with the step's edits, each made once, in order.
  const answer = (i, k) => steps(i)[k].edits.reduce((c, [from, to]) => c.replace(from, to), original[i])

  // Main lessons are numbered 1 to 26. A deep lesson names its main lesson in `under`, follows it in
  // the list, and is numbered from it: 10.1, 10.2.
  const mains = [], kids = L.map(() => []), up = L.map(() => -1)
  L.forEach((l, i) => {
    if (!l.under) { mains.push(i); return }
    up[i] = L.findIndex((m) => m.id === l.under && !m.under)
    kids[up[i]].push(i)
  })
  const rank = (i) => mains.indexOf(up[i] < 0 ? i : up[i]) + 1
  const label = (i) => up[i] < 0 ? two(rank(i)) : `${two(rank(i))}.${kids[up[i]].indexOf(i) + 1}`
  const hashOf = (i) => up[i] < 0 ? L[i].id : `${L[up[i]].id}/${L[i].id}`
  const deepCount = L.length - mains.length

  let cur = -1, swap = 0
  // #errors, #errors/wrap, #10, #10.1, or the page a lesson covers, which the old written tour
  // used as its anchors.
  const fromHash = () => {
    const h = decodeURIComponent(location.hash.slice(1)).toLowerCase(), id = h.split('/').pop()
    const [, n, k] = h.match(/^(\d+)(?:\.(\d+))?$/) || []
    if (n >= 1 && n <= mains.length) { const m = mains[n - 1]; return k >= 1 && k <= kids[m].length ? kids[m][k - 1] : m }
    const at = L.findIndex((l) => l.id === id)
    return at >= 0 ? at : Math.max(h ? L.findIndex((l) => l.doc === h && !l.under) : 0, 0)
  }
  const goto = (i) => { if (i >= 0 && i < L.length && i !== cur) location.hash = hashOf(i) }
  // Next walks the main lessons. Inside a deep dive it walks that dive, then carries on after its
  // main lesson. -1 past the end.
  const after = (i) => {
    const m = up[i] < 0 ? i : up[i], sib = kids[m], at = sib.indexOf(i)
    if (at >= 0 && at + 1 < sib.length) return sib[at + 1]
    return mains[mains.indexOf(m) + 1] ?? -1
  }
  const before = (i) => {
    if (up[i] < 0) return mains[mains.indexOf(i) - 1] ?? -1
    const sib = kids[up[i]], at = sib.indexOf(i)
    return at > 0 ? sib[at - 1] : up[i]
  }

  const ran = (i) => done.has(L[i].id)
  const track = window.TourTrack($('learn-track'), mains.map((i) => L[i].title), 'Lesson', (n) => goto(mains[n - 1]), mains.map((i) => kids[i].length))
  const paintTrack = () => track.paint(rank(cur), (n) => ran(mains[n]), (n, k) => ran(kids[mains[n]][k]), up[cur] < 0 ? rank(cur) : label(cur).replace(/^0/, ''), L[cur].title)

  // Marks the current lesson's steps that `pass` accepts. Returns whether any step passed just now.
  function check(pass) {
    if (tab !== 0) return false
    const fresh = []
    steps(cur).forEach((s, k) => { if (!stepDone(cur, k) && pass(s)) fresh.push(k) })
    if (!fresh.length) return false
    for (const k of fresh) passed.add(`${L[cur].id}/${k + 1}`)
    try { localStorage.setItem('tour-steps', JSON.stringify([...passed])) } catch {}
    paintExercise(fresh)
    return true
  }

  const { ed, stop, clear } = S.program({
    src: $('learn-src'), hl: $('learn-hl'), button: $('learn-run'), out: $('learn-out'), status: $('learn-status'), mood: track.mood,
    onStart: () => { keep(); got.hidden = true },
    onDone: (out) => {
      done.add(L[cur].id)
      try { localStorage.setItem('learn-done', JSON.stringify([...done])) } catch {}
      paintTrack()
      // The Go deeper list on the page shows this lesson ran.
      for (const a of lesson.querySelectorAll(`.tl-deep a[data-i="${cur}"]`)) a.classList.add('done')
      check((s) => s.prints && out.split('\n').includes(s.prints))
      if (refusedIn === cur) progress.fixed = true
      refusedIn = -1
      award()
    },
    onTrap: () => { progress.trapped = true; award() },
    // A refusal an exercise asked for is a good result, so Hemo-chan is happy about it.
    onRefused: (log) => {
      for (const [, c] of log.matchAll(/\brejected ([a-z_]+)/g)) progress.codes.add(c)
      refusedIn = cur
      if (check((s) => s.refused && log.includes(`rejected ${s.refused}`))) track.mood('happy')
      award()
    },
  })

  // The exercise under the lesson's text: each step says what to change, or leaves that to the
  // text above it, and what the compiler or the program does then. Steps that passed just now
  // (`fresh`) get a short pop, and the whole card when it's the last one.
  function exerciseHTML(i, fresh = []) {
    const all = solved(i)
    return `<div class="tl-ex-head"><i class="tl-ex-drop" aria-hidden="true"></i><h2>Exercise</h2><span class="tl-ex-state">${all ? 'done' : `${steps(i).filter((_, k) => stepDone(i, k)).length} of ${steps(i).length}`}</span></div>
      <ol>${steps(i).map((s, k) => {
        const ok = stepDone(i, k)
        const goal = s.refused ? `The compiler refuses it with \`${s.refused}\`.` : `It prints \`${s.prints}\`.`
        return `<li class="${ok ? 'done' : ''}${fresh.includes(k) ? ' fresh' : ''}"><span class="tl-ex-box" aria-hidden="true"></span><p>${s.do ? `${inline(s.do, docs)} ` : ''}${inline(goal, docs)}<span class="sr-only">${ok ? ' Done.' : ' Not done yet.'}</span>${ok ? '' : ` <button type="button" class="tl-ex-ans" data-k="${k}">Show answer</button>`}</p></li>`
      }).join('')}</ol>`
  }
  const said = Object.assign(document.createElement('p'), { id: 'tl-ex-said', className: 'sr-only' })
  said.setAttribute('role', 'status')
  document.body.append(said)
  function paintExercise(fresh) {
    const box = lesson.querySelector('.tl-ex')
    if (!box) return
    const all = solved(cur)
    box.innerHTML = exerciseHTML(cur, fresh)
    box.classList.toggle('done', all)
    if (all && !S.still.matches) { box.classList.remove('won'); void box.offsetWidth; box.classList.add('won') }
    said.textContent = all ? 'Exercise done.' : 'Exercise step done.'
  }

  // The list of lessons, by part, with each deep lesson under its main one and a filled drop for
  // each one that ran. The menu numbers its buttons in this order.
  const order = mains.flatMap((m) => [m, ...kids[m]])
  const parts = []
  order.forEach((i) => {
    const l = L[i]
    if (parts.at(-1)?.name !== esc(l.part)) parts.push({ name: esc(l.part), items: [] })
    parts.at(-1).items.push(`<span class="tm-num${up[i] < 0 ? '' : ' tm-sub'}">${label(i)}</span><span class="tm-title">${esc(l.title)}</span>${l.exercise ? '<i class="tm-ex" title="Exercise"></i>' : ''}<i class="tm-drop"></i>`)
  })
  // Badges are worked out from the progress record each time, so a badge added later goes to
  // everyone who already qualifies. Each is [id, name, what earns it, whether it's earned].
  let refusedIn = -1
  const partNames = [...new Set(L.map((l) => l.part))]
  const inPart = (p) => L.map((_, i) => i).filter((i) => L[i].part === p)
  const badges = () => [
    ['first', 'First run', 'Run any program in the tour.', done.size > 0],
    ['fixed', 'Refused, then fixed', 'The compiler refuses a lesson\'s program, and then you make it run.', progress.fixed],
    ['exercise', 'First exercise', 'Finish every step of one exercise.', L.some((_, i) => solved(i))],
    ['trap', 'Stopped at run time', 'A program traps: an overflow, a failed contract or an index past the end.', progress.trapped],
    ['deep', 'Went deeper', 'Run every deep dive under one lesson.', mains.some((m) => kids[m].length > 0 && kids[m].every(ran))],
    ['tour', 'Tour finished', 'Run every main lesson.', mains.every(ran)],
    ...partNames.map((p) => [`part:${p}`, p, `Run every lesson in ${p} and finish its exercises.`, inPart(p).every((i) => ran(i) && (!steps(i).length || solved(i)))]),
  ]
  const DROP = '<svg viewBox="340 270 344 490" aria-hidden="true"><path d="M 494.75 307.37 A 20 20 0 0 1 529.25 307.37 L 648.24 509.99 A 158 158 0 1 1 375.76 509.99 Z"/></svg>'
  // The line under the output when a run earns a badge. It fades out after a few seconds, or
  // when the next run starts, and waits while the pointer or focus is on it.
  const got = Object.assign(document.createElement('div'), { className: 'tour-got', hidden: true })
  got.setAttribute('role', 'status')
  $('learn-out').after(got)
  let gotT
  const fadeGot = () => {
    clearTimeout(gotT)
    gotT = setTimeout(() => {
      if (got.matches(':hover, :focus-within')) return
      got.classList.add('fade')
      gotT = setTimeout(() => { got.hidden = true; got.classList.remove('fade') }, 400)
    }, 6000)
  }
  const holdGot = () => { clearTimeout(gotT); got.classList.remove('fade') }
  got.addEventListener('pointerenter', holdGot)
  got.addEventListener('focusin', holdGot)
  got.addEventListener('pointerleave', fadeGot)
  got.addEventListener('focusout', fadeGot)
  got.addEventListener('click', (e) => { if (e.target.closest('button')) { $('tour-pick').click(); showTab('badges') } })
  // Badges already earned when the page loads, such as from lessons run before badges existed,
  // count as announced.
  function award(quiet = false) {
    save()
    const fresh = badges().filter(([id, , , on]) => on && !progress.told.has(id))
    if (!fresh.length) return
    for (const [id] of fresh) progress.told.add(id)
    save()
    if (quiet) return
    got.innerHTML = `${DROP}<span>${fresh.length > 1 ? 'Badges' : 'Badge'}: <b>${fresh.map(([, n]) => esc(n)).join('</b>, <b>')}</b></span><button type="button">See badges</button>`
    got.hidden = false
    got.classList.remove('pop', 'fade'); void got.offsetWidth; got.classList.add('pop')
    fadeGot()
    const out = $('learn-out'); out.scrollTop = out.scrollHeight
    track.mood('happy')
  }

  S.menu($('tour-pick'), $('tour-menu'), 'Lessons', parts, (n) => { goto(order[n]); lesson.focus({ preventScroll: true }) }, (items) => {
    items.forEach((b, n) => {
      const i = order[n]
      b.classList.toggle('done', ran(i))
      b.classList.toggle('solved', solved(i))
      b.classList.toggle('deep', up[i] >= 0)
      b.setAttribute('aria-label', `${up[i] < 0 ? 'Lesson' : 'Deep dive'} ${label(i).replace(/^0/, '')}. ${L[i].title}${ran(i) ? ', ran' : ''}${solved(i) ? ', exercise done' : steps(i).length ? ', has an exercise' : ''}`)
      if (i === cur) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current')
    })
    paintCount()
    showTab('lessons')
  })

  function paintCount() {
    const m = mains.filter(ran).length
    $('tm-count').textContent = `${m} of ${mains.length} lessons, ${done.size - m} of ${deepCount} deep dives run, ${L.filter((_, i) => solved(i)).length} of ${exerciseCount} exercises done`
  }

  // The menu's second tab lists the badges, the refusal codes seen, and a way to start over.
  const panel = document.querySelector('#tour-menu .tm-panel'), lessonList = panel.querySelector('.tm-parts')
  panel.querySelector('.tm-head').insertAdjacentHTML('afterend', `<div class="tm-tabs" role="tablist" aria-label="Lessons or badges">
    <button type="button" role="tab" data-tab="lessons">Lessons</button><button type="button" role="tab" data-tab="badges">Badges</button></div>`)
  const badgeList = Object.assign(document.createElement('div'), { className: 'tm-badges' })
  lessonList.after(badgeList)
  function paintBadges() {
    const bs = badges(), general = bs.filter(([id]) => !id.startsWith('part:')), partBs = bs.filter(([id]) => id.startsWith('part:'))
    const card = ([, n, d, on]) => `<li class="${on ? 'on' : ''}">${DROP}<div><b>${esc(n)}</b><span>${esc(d)}</span></div><span class="sr-only">${on ? 'Earned.' : 'Not earned yet.'}</span></li>`
    badgeList.innerHTML = `<p class="tm-note">Kept in this browser. Nothing is sent to the server.</p>
      <ul class="tm-bgrid">${general.map(card).join('')}</ul>
      <h3>Parts</h3><ul class="tm-bgrid parts">${partBs.map(card).join('')}</ul>
      <h3>Refusals you've seen</h3>${progress.codes.size
        ? `<p class="tm-codes">${[...progress.codes].sort().map((c) => `<a href="${docs}diagnostics.html#diagnostic-codes"><code>${esc(c)}</code></a>`).join('')}</p>`
        : '<p class="tm-note">None yet. Each code the compiler refuses a program with shows up here.</p>'}
      <p class="tm-reset"><button type="button">Reset progress</button></p>`
  }
  function showTab(t) {
    for (const b of panel.querySelectorAll('.tm-tabs [data-tab]')) b.setAttribute('aria-selected', String(b.dataset.tab === t))
    lessonList.hidden = t !== 'lessons'
    badgeList.hidden = t !== 'badges'
    if (t === 'badges') { paintBadges(); panel.querySelector('[data-tab="badges"]').focus() }
  }
  panel.addEventListener('click', (e) => {
    const t = e.target.closest('.tm-tabs [data-tab]')
    if (t) { showTab(t.dataset.tab); return }
    if (e.target.closest('.tm-reset button')) {
      if (!confirm('Forget which lessons ran, the exercises you finished and your badges?')) return
      for (const k of ['learn-done', 'tour-steps', 'tour-progress']) { try { localStorage.removeItem(k) } catch {} }
      done.clear(); passed.clear(); progress.codes.clear(); progress.told.clear(); progress.trapped = progress.fixed = false
      paintBadges(); paintTrack(); paintCount(); got.hidden = true
      for (const b of lessonList.querySelectorAll('button.done, button.solved')) b.classList.remove('done', 'solved')
      const box = lesson.querySelector('.tl-ex')
      if (box) { box.innerHTML = exerciseHTML(cur); box.classList.remove('done', 'won') }
      for (const a of lesson.querySelectorAll('.tl-deep a.done')) a.classList.remove('done')
    }
  })
  award(true)

  function render(i) {
    const l = L[i], m = up[i] < 0 ? i : up[i], deep = up[i] >= 0
    const links = [[l.docTitle, l.doc, true], ...(l.refs || [])]
    const dive = kids[m].length ? `<nav class="tl-deep" aria-label="Go deeper"><h2>${deep ? `Deep dives from lesson ${rank(i)}` : 'Go deeper'}</h2><ol>${kids[m].map((k) =>
      `<li><a href="#${hashOf(k)}" data-i="${k}"${ran(k) ? ' class="done"' : ''}${k === i ? ' aria-current="page"' : ''}><span class="tm-num">${label(k)}</span><span class="tm-title">${esc(L[k].title)}</span><i class="tm-drop"></i></a></li>`).join('')}</ol>${deep
      ? `<a class="tl-back" href="#${hashOf(m)}">Back to lesson ${rank(i)}, ${esc(L[m].title)}</a>` : ''}</nav>` : ''
    lesson.innerHTML = `<header class="tl-head"><div>
        <div class="tl-eyebrow"><span>${deep ? 'Deep dive' : 'Lesson'} ${label(i)}</span><span class="tl-part">${esc(l.part)}</span></div>
        <h1>${esc(l.title)}</h1>
      </div><span class="tl-big${deep ? ' sub' : ''}" aria-hidden="true">${label(i)}</span></header>
      ${l.text.map((p) => `<p>${inline(p, docs)}</p>`).join('')}
      ${steps(i).length ? `<section class="tl-ex${solved(i) ? ' done' : ''}" aria-label="Exercise">${exerciseHTML(i)}</section>` : ''}
      ${dive}
      <nav class="tl-more" aria-label="Read more"><h2>Read more</h2><ul>${links.map(([t, s, main]) =>
        `<li${main ? ' class="main"' : ''}><a href="${href(s)}">${/^[a-z][\w.:-]*( [a-z][\w-]*)?$/.test(t) ? `<code>${esc(t)}</code>` : esc(t)}</a></li>`).join('')}</ul></nav>`
    ;[...lesson.children].forEach((c, n) => c.style.setProperty('--i', n))
    lesson.scrollTop = 0
    shown = i
    open(0)
    prev.disabled = before(i) < 0
    const nx = after(i)
    next.querySelector('span').textContent = nx < 0 ? 'Lab' : deep && up[nx] < 0 ? `Lesson ${rank(nx)}` : 'Next'
    $('tp-num').textContent = label(i)
    $('tp-title').textContent = l.title
    document.title = `${l.title} · Tour · Blood docs`
  }

  // The tabs over the editor, when the lesson has examples besides its own program.
  const files = document.querySelector('.tour-file')
  function paintTabs() {
    const ps = progs[shown]
    files.classList.toggle('has-tabs', ps.length > 1)
    if (ps.length < 2) { files.removeAttribute('role'); files.textContent = 'main.blood'; return }
    files.setAttribute('role', 'tablist'); files.setAttribute('aria-label', 'Programs')
    files.innerHTML = ps.map((p, t) => `<button type="button" role="tab" data-t="${t}" aria-selected="${t === tab}" tabindex="${t === tab ? 0 : -1}">${esc(p.file)}</button>`).join('')
  }
  // Puts program t of the shown lesson in the editor.
  function open(t) {
    tab = t
    ed.set(draft(shown, t))
    resetBtn.disabled = ed.get() === progs[shown][t].code
    clear(t ? 'Another program on this lesson\'s topic. Press Run to compile it to WebAssembly and run it here.' : 'Press Run to compile this program to WebAssembly and run it here.')
    paintTabs()
  }
  files.addEventListener('click', (e) => {
    const b = e.target.closest('[data-t]')
    if (!b || +b.dataset.t === tab) return
    keep(); stop(); open(+b.dataset.t)
    files.querySelector(`[data-t="${tab}"]`).focus()
  })
  files.addEventListener('keydown', (e) => {
    if (!files.classList.contains('has-tabs') || (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight')) return
    e.preventDefault()
    const n = progs[shown].length
    keep(); stop(); open((tab + (e.key === 'ArrowRight' ? 1 : n - 1)) % n)
    files.querySelector(`[data-t="${tab}"]`).focus()
  })

  // Shows lesson n, sliding in from the side we're travelling towards.
  function show(n) {
    if (n === cur) return
    const dir = cur < 0 ? 0 : Math.sign(n - cur), from = cur
    keep()
    cur = n
    stop()
    paintTrack()
    if (from >= 0) track.hopTo(Math.max(Math.abs(rank(n) - rank(from)), 1))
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

  lesson.addEventListener('click', (e) => {
    const b = e.target.closest('.tl-ex-ans')
    if (!b) return
    keep(); stop()
    if (tab !== 0) open(0)
    ed.set(answer(cur, +b.dataset.k)); keep()
    resetBtn.disabled = false
    $('learn-run').focus()
  })
  resetBtn.addEventListener('click', () => { stop(); ed.set(progs[shown][tab].code); keep(); open(tab); $('learn-src').focus() })
  $('learn-src').addEventListener('input', () => { resetBtn.disabled = ed.get() === progs[shown][tab].code })
  const step = (d) => { const to = d > 0 ? after(cur) : before(cur); if (to >= 0) goto(to); else if (d > 0) location.href = 'https://lab.blooddocs.dev/' }
  prev.addEventListener('click', () => step(-1))
  next.addEventListener('click', () => step(1))
  addEventListener('hashchange', () => show(fromHash()))
  addEventListener('pagehide', keep)
  track.steer($('learn-text'), (d) => { const to = d > 0 ? after(cur) : before(cur); if (to >= 0) goto(to) })

  show(fromHash())
})()

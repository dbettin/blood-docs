// The tour: one lesson per slide, lessons from data/tour-lessons.json (embedded by the build).
(() => {
  const R = window.BloodRunner
  const L = JSON.parse(document.getElementById('tour-data').textContent)
  const $ = (id) => document.getElementById(id)
  const lesson = $('learn-lesson'), code = $('learn-code'), out = $('learn-out'), status = $('learn-status')
  const runBtn = $('learn-run'), resetBtn = $('learn-reset'), prev = $('learn-prev'), next = $('learn-next')
  const ed = R.editor($('learn-src'), $('learn-hl'), go)
  const original = L.map((l) => l.code.join('\n'))
  const drafts = original.slice()
  let done = new Set()
  try { done = new Set(JSON.parse(localStorage.getItem('learn-done') || '[]')) } catch {}

  const { esc, inline } = R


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

  function render(n) {
    const l = L[n - 1]
    lesson.innerHTML = `<div class="learn-num">Lesson ${String(n).padStart(2, '0')}</div>
      <h2>${esc(l.title)}</h2>
      ${l.text.map((p) => `<p>${inline(p)}</p>`).join('')}
      <p class="learn-more"><a href="${l.doc}.html">More in ${esc(l.docTitle)} →</a></p>`
    ;[...lesson.children].forEach((c, i) => c.style.setProperty('--i', i))
    ed.set(drafts[n - 1])
    resetBtn.disabled = drafts[n - 1] === original[n - 1]
    out.textContent = ''; out.className = 'play-out learn-out idle'; out.dataset.hint = 'Press Run to compile this program to WebAssembly and run it here.'
    status.textContent = ''
    prev.disabled = n === 1
    next.querySelector('span').textContent = n === L.length ? 'Playground' : 'Next'
    document.title = `${l.title} · Tour · Blood docs`
  }

  // Shows lesson n, sliding in from the side we're travelling towards.
  function show(n) {
    if (n === cur) return
    const dir = cur === 0 ? 0 : Math.sign(n - cur), from = cur
    if (cur) drafts[cur - 1] = ed.get()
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
    typer.stop(); out.textContent = ''; out.className = 'play-out learn-out'
    status.textContent = 'compiling…'; mood('busy')
    const b = await R.build(ed.get())
    if (id !== runId) return
    if (!b.ok) {
      out.className = 'play-out learn-out err'; out.textContent = b.text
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
  resetBtn.addEventListener('click', () => { drafts[cur - 1] = original[cur - 1]; const c = cur; cur = 0; show(c); $('learn-src').focus() })
  $('learn-src').addEventListener('input', () => { resetBtn.disabled = ed.get() === original[cur - 1] })
  prev.addEventListener('click', () => goto(cur - 1))
  next.addEventListener('click', () => { if (cur === L.length) location.href = 'playground.html'; else goto(cur + 1) })
  addEventListener('hashchange', () => show(fromHash()))
  track.steer($('learn-text'), (d) => goto(cur + d))

  show(fromHash())
})()

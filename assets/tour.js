// The written tour as a carousel: each h2 and what follows it becomes a slide.
// Without JavaScript the page stays one long read.
(() => {
  // Slides with a matching program in the playground's tour.
  const LESSON = { 'values-and-types': 'let', 'structs-and-enums': 'enums', 'options-and-errors': 'errors', effects: 'needs', ownership: 'ownership',
    loops: 'loops', closures: 'closures', 'refinement-types': 'refinement', 'code-from-types': 'derive' }
  const main = document.getElementById('main'), article = main.querySelector('article'), pager = main.querySelector('.pager')
  const heads = [...article.querySelectorAll(':scope > h2')]
  const track = document.createElement('div'), stage = document.createElement('div'), nav = document.createElement('nav')
  track.className = 'learn-track'; stage.className = 'tour-stage'; nav.className = 'learn-nav tour-nav'
  nav.setAttribute('aria-label', 'Previous and next slide')
  nav.innerHTML = `<button class="btn" type="button">← <span>Previous</span></button><span class="learn-keys"><kbd>←</kbd> <kbd>→</kbd></span><button class="btn primary" type="button"><span>Next</span> →</button>`
  heads[0].before(track, stage, nav)
  const slides = heads.map((h) => {
    const s = document.createElement('section')
    s.className = 'tour-slide'; s.hidden = true; s.tabIndex = -1
    s.setAttribute('aria-labelledby', h.id)
    let el = h
    while (el && (el === h || el.tagName !== 'H2')) { const next = el.nextElementSibling; s.append(el); el = next }
    ;[...s.children].forEach((c, i) => c.style.setProperty('--i', i))
    const id = LESSON[h.id], copy = s.querySelector('figcaption .copy')
    if (id && copy) copy.insertAdjacentHTML('beforebegin', `<a class="run" href="playground.html#tour=${id}" title="Open a program about this in the playground">playground ▸</a>`)
    stage.append(s)
    return s
  })
  main.classList.add('tour-page')

  const titles = heads.map((h) => [...h.childNodes].filter((n) => !n.classList?.contains('anchor')).map((n) => n.textContent).join('').trim())
  const [prev, next] = nav.querySelectorAll('button')
  let cur = 0
  const goto = (n) => { if (n >= 1 && n <= slides.length && n !== cur) { history.pushState(null, '', `#${heads[n - 1].id}`); show(n) } }
  const fromHash = () => { const id = decodeURIComponent(location.hash.slice(1)); return Math.max(heads.findIndex((h) => h.id === id), 0) + 1 }
  const t = window.TourTrack(track, titles, 'Slide', goto)

  function show(n) {
    if (n === cur) return
    const from = cur
    cur = n
    slides.forEach((s, i) => { s.hidden = i + 1 !== n; s.classList.remove('in-l', 'in-r') })
    if (from) slides[n - 1].classList.add(n > from ? 'in-r' : 'in-l')
    t.paint(n)
    if (from) t.hopTo(Math.abs(n - from)) // after paint, so the drip falls where the drop lands
    prev.disabled = n === 1
    next.disabled = n === slides.length
    pager.hidden = n !== slides.length
    if (from && track.getBoundingClientRect().top < 70) track.scrollIntoView({ block: 'start' })
    dispatchEvent(new Event('scroll')) // site.js re-marks "On this page"
  }
  prev.addEventListener('click', () => goto(cur - 1))
  next.addEventListener('click', () => goto(cur + 1))
  // pushState, so moving between slides doesn't jump the page to the heading.
  document.querySelector('.toc')?.addEventListener('click', (e) => {
    const a = e.target.closest('a'), i = a ? heads.findIndex((h) => `#${h.id}` === a.hash) : -1
    if (i >= 0 && !e.metaKey && !e.ctrlKey) { e.preventDefault(); goto(i + 1) }
  })
  // Going back would scroll to the heading too; stay where the reader is.
  history.scrollRestoration = 'manual'
  addEventListener('popstate', () => { const y = scrollY; show(fromHash()); requestAnimationFrame(() => scrollTo(0, Math.min(y, scrollY))) })
  t.steer(stage, (d) => goto(cur + d))
  show(fromHash())
  // The browser scrolls a linked heading to the top, which would hide the track.
  if (location.hash) addEventListener('load', () => requestAnimationFrame(() => scrollTo(0, 0)))
})()

// The track above both tours: a small blood drop per step, and Hemo-chan, who hops between them.
window.TourTrack = (root, titles, noun, onPick) => {
  const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;')
  const label = noun.toLowerCase()
  const DROP = 'M 494.75 307.37 A 20 20 0 0 1 529.25 307.37 L 648.24 509.99 A 158 158 0 1 1 375.76 509.99 Z'
  root.innerHTML = `
    <div class="lt-line">
      <div class="lt-rail"><div class="lt-fill"></div></div>
      <ol class="lt-dots" aria-label="${noun}s">${titles.map((t, i) => `<li><button type="button" aria-label="${noun} ${i + 1}: ${esc(t)}" title="${i + 1}. ${esc(t)}"><svg viewBox="340 270 344 490" aria-hidden="true"><path d="${DROP}"/></svg></button></li>`).join('')}</ol>
      <svg class="lt-drip" viewBox="340 270 344 490" aria-hidden="true"><path d="${DROP}"/></svg>
      <div class="lt-mascot" aria-hidden="true">
        <div class="lt-hop"><div class="lt-body"></div></div>
        <div class="lt-splash"></div>
      </div>
    </div>
    <div class="lt-count" aria-live="polite" aria-label="${label}"><b>1</b> / ${titles.length}</div>`
  const $ = (s) => root.querySelector(s)
  const line = $('.lt-line'), dots = $('.lt-dots'), fill = $('.lt-fill'), mascot = $('.lt-mascot'), hop = $('.lt-hop'), count = $('.lt-count b'), drip = $('.lt-drip')
  const buttons = [...dots.querySelectorAll('button')]
  const still = matchMedia('(prefers-reduced-motion: reduce)')
  let cur = 0, hemo = null
  // Without her rig the current step is still marked on the track.
  import('./hemo.js').then((m) => m.mount($('.lt-body'))).then((h) => { hemo = h }, () => {})
  buttons.forEach((b, i) => b.addEventListener('click', () => onPick(i + 1)))

  // Moves to step n (from 1). isDone(i) fills the drop of a finished step; by default, every step before n.
  function paint(n, isDone = (i) => i + 1 < n) {
    cur = n
    buttons.forEach((b, i) => {
      b.classList.toggle('done', isDone(i))
      b.classList.toggle('past', i + 1 < n)
      if (i + 1 === n) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current')
    })
    count.textContent = n
    place()
  }
  function place() {
    if (!cur) return
    const b = buttons[cur - 1], x = b.offsetLeft + b.offsetWidth / 2
    line.style.setProperty('--x', `${x}px`)
    fill.style.width = `${x}px`
  }
  // She hops along the track and drips where she lands; further jumps go higher.
  function hopTo(steps) {
    if (still.matches || !hop.animate) return
    const h = Math.min(8 + steps * 3, 22)
    hop.animate([
      { transform: 'translateY(0) scale(1, 1)' },
      { transform: 'translateY(0) scale(1.18, .8)', offset: .12 },
      { transform: `translateY(-${h}px) scale(.88, 1.12)`, offset: .5 },
      { transform: 'translateY(0) scale(1.2, .78)', offset: .86 },
      { transform: 'translateY(0) scale(1, 1)' },
    ], { duration: 520, easing: 'ease-in-out' })
    drip.getAnimations().forEach((a) => a.cancel())
    drip.animate([
      { opacity: 1, transform: 'translate(var(--x), 0) scale(.3)' },
      { opacity: 1, transform: 'translate(var(--x), 2px) scale(1)', offset: .35, easing: 'ease-in' },
      { opacity: 1, transform: 'translate(var(--x), 13px) scale(.9, 1.15)', offset: .8 },
      { opacity: 0, transform: 'translate(var(--x), 17px) scale(1.5, .3)' },
    ], { duration: 650, delay: 440 })
  }
  // Left and right arrow keys, and a horizontal swipe on `area`.
  function steer(area, step) {
    document.addEventListener('keydown', (e) => {
      if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return
      if (e.target.closest('textarea, input, select, [contenteditable]') || document.querySelector('.search:not([hidden])')) return
      if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1) }
      if (e.key === 'ArrowRight') { e.preventDefault(); step(1) }
    })
    let touch = null
    area.addEventListener('touchstart', (e) => {
      const t = e.touches[0], pre = e.target.closest('pre')
      // A wide code block scrolls sideways itself.
      touch = pre && pre.scrollWidth > pre.clientWidth ? null : { x: t.clientX, y: t.clientY }
    }, { passive: true })
    area.addEventListener('touchend', (e) => {
      if (!touch) return
      const t = e.changedTouches[0], dx = t.clientX - touch.x, dy = t.clientY - touch.y
      touch = null
      if (Math.abs(dx) > 60 && Math.abs(dx) > 1.5 * Math.abs(dy)) step(dx < 0 ? 1 : -1)
    })
  }
  addEventListener('resize', place)
  document.fonts?.ready.then(place)
  requestAnimationFrame(() => requestAnimationFrame(() => line.classList.add('ready')))
  return { paint, hopTo, steer, mascot, hop, cheer: () => hemo?.tap(), splash: $('.lt-splash'), still }
}
